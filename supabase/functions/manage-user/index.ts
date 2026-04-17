import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const profileSchema = z.object({
  fullName: z.string().max(200).optional(),
  title: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
  avatarUrl: z.string().url().max(2000).nullable().optional(),
}).optional();

const clientLinkSchema = z.object({
  clientId: z.string().min(1).max(120),
  portalRole: z.enum(["contato_principal", "acompanhante", "aprovador", "observador"]),
}).nullable().optional();

const actionSchema = z.object({
  action: z.enum(["ban", "unban", "delete", "resend_invite", "list", "update"]),
  userId: z.string().uuid().optional(),
  profile: profileSchema,
  accountType: z.enum(["client", "internal"]).optional(),
  clientLink: clientLinkSchema,
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerId = claimsData.claims.sub;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Check caller is internal
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "internal")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden: internal role required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parseResult = actionSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return new Response(JSON.stringify({ error: "Invalid input", details: parseResult.error.flatten() }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, userId, profile, accountType, clientLink } = parseResult.data;

    // LIST action: return all managed users
    if (action === "list") {
      const { data: users, error: listError } = await adminClient.rpc("list_managed_users");
      if (listError) {
        console.error("list_managed_users error:", listError.code);
        return new Response(JSON.stringify({ error: "Failed to list users" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Group by user_id
      const grouped: Record<string, any> = {};
      for (const row of users || []) {
        if (!grouped[row.user_id]) {
          grouped[row.user_id] = {
            id: row.user_id,
            email: row.email,
            fullName: row.full_name,
            title: row.title,
            phone: row.phone,
            avatarUrl: row.avatar_url,
            accountType: row.account_type,
            portalRole: row.portal_role,
            clientId: row.client_id,
            company: row.company,
            createdAt: row.created_at,
            lastSignInAt: row.last_sign_in_at,
            emailConfirmedAt: row.email_confirmed_at,
            isBanned: row.is_banned,
            onboardingCompleted: row.onboarding_completed,
            clients: [],
          };
        }
        if (row.client_id) {
          grouped[row.user_id].clients.push({
            clientId: row.client_id,
            company: row.company,
            portalRole: row.portal_role,
          });
        }
      }

      return new Response(JSON.stringify({ users: Object.values(grouped) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For other actions, userId is required
    if (!userId) {
      return new Response(JSON.stringify({ error: "userId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Prevent self-action
    if (userId === callerId) {
      return new Response(JSON.stringify({ error: "Cannot perform action on yourself" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    switch (action) {
      case "update": {
        // Update profile
        if (profile) {
          const profileUpdate: Record<string, unknown> = {};
          if (profile.fullName !== undefined) profileUpdate.full_name = profile.fullName;
          if (profile.title !== undefined) profileUpdate.title = profile.title;
          if (profile.phone !== undefined) profileUpdate.phone = profile.phone;
          if (profile.avatarUrl !== undefined) profileUpdate.avatar_url = profile.avatarUrl;

          if (Object.keys(profileUpdate).length > 0) {
            const { error: profErr } = await adminClient
              .from("profiles")
              .update(profileUpdate)
              .eq("id", userId);
            if (profErr) {
              console.error("profile update error:", profErr.code);
              return new Response(JSON.stringify({ error: "Failed to update profile" }), {
                status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
              });
            }
          }
        }

        // Update account type (role)
        if (accountType) {
          // Read current role
          const { data: currentRole } = await adminClient
            .from("user_roles")
            .select("role")
            .eq("user_id", userId)
            .maybeSingle();

          const current = currentRole?.role as "client" | "internal" | undefined;

          if (current !== accountType) {
            // Prevent self-demotion from internal -> client
            if (userId === callerId && current === "internal" && accountType === "client") {
              return new Response(JSON.stringify({ error: "Cannot demote yourself from internal to client" }), {
                status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
              });
            }

            await adminClient.from("user_roles").delete().eq("user_id", userId);
            const { error: roleErr } = await adminClient.from("user_roles").insert({ user_id: userId, role: accountType });
            if (roleErr) {
              console.error("role update error:", roleErr.code);
              return new Response(JSON.stringify({ error: "Failed to update account type" }), {
                status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
              });
            }
          }
        }

        // Manage client links
        if (accountType === "internal") {
          // Internal users: remove all client links
          await adminClient.from("client_users").delete().eq("user_id", userId);
        } else if (accountType === "client" || (accountType === undefined && clientLink !== undefined)) {
          // Replace client links if provided
          if (clientLink !== undefined) {
            await adminClient.from("client_users").delete().eq("user_id", userId);
            if (clientLink) {
              const { error: linkErr } = await adminClient.from("client_users").insert({
                user_id: userId,
                client_id: clientLink.clientId,
                portal_role: clientLink.portalRole,
              });
              if (linkErr) {
                console.error("client link error:", linkErr.code);
                return new Response(JSON.stringify({ error: "Failed to update client link" }), {
                  status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
              }
            }
          }
        }

        return new Response(JSON.stringify({ success: true, message: "User updated" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "ban": {
        const { error } = await adminClient.auth.admin.updateUserById(userId, {
          ban_duration: "876000h",
        });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: "User banned" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "unban": {
        const { error } = await adminClient.auth.admin.updateUserById(userId, {
          ban_duration: "none",
        });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: "User unbanned" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "delete": {
        const { error } = await adminClient.auth.admin.deleteUser(userId);
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, message: "User deleted" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "resend_invite": {
        const { data: userData, error: userError } = await adminClient.auth.admin.getUserById(userId);
        if (userError || !userData?.user) {
          return new Response(JSON.stringify({ error: "User not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const { error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(userData.user.email!, {
          redirectTo: `${supabaseUrl.replace('.supabase.co', '.lovable.app')}/activate`,
        });

        if (inviteError) {
          if (inviteError.message?.includes("already been registered") || inviteError.message?.includes("already confirmed")) {
            const { error: linkError } = await adminClient.auth.admin.generateLink({
              type: "magiclink",
              email: userData.user.email!,
              options: {
                redirectTo: `${supabaseUrl.replace('.supabase.co', '.lovable.app')}/activate`,
              },
            });
            if (linkError) throw linkError;
          } else {
            throw inviteError;
          }
        }

        return new Response(JSON.stringify({ success: true, message: "Invite resent" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        return new Response(JSON.stringify({ error: "Unknown action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
  } catch (err) {
    console.error("manage-user error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
