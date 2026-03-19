import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verify caller is authenticated and internal
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller role
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check caller is internal
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "internal")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden: internal role required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { email, fullName, title, phone, clientId, projectIds, portalRole } = body;

    if (!email || !clientId) {
      return new Response(JSON.stringify({ error: "email and clientId are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1) Create or invite the user via admin API
    const { data: inviteData, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: {
        full_name: fullName || "",
        title: title || "",
        phone: phone || "",
        account_type: "client",
        portal_role: portalRole || "acompanhante",
        client_id: clientId,
        project_ids: projectIds || [],
      },
      redirectTo: `${supabaseUrl.replace('.supabase.co', '.lovable.app')}/activate`,
    });

    if (inviteError) {
      // If user already exists, just link them
      if (inviteError.message?.includes("already been registered") || inviteError.message?.includes("already exists")) {
        // Get existing user
        const { data: { users: existingUsers } } = await adminClient.auth.admin.listUsers();
        const existingUser = existingUsers?.find((u: any) => u.email === email);

        if (existingUser) {
          // Ensure client role exists
          await adminClient.from("user_roles").upsert(
            { user_id: existingUser.id, role: "client" },
            { onConflict: "user_id,role" }
          );

          // Link to client
          await adminClient.from("client_users").upsert(
            { user_id: existingUser.id, client_id: clientId },
            { onConflict: "user_id,client_id" }
          );

          return new Response(JSON.stringify({
            success: true,
            userId: existingUser.id,
            message: "User already exists, linked to client",
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      return new Response(JSON.stringify({ error: inviteError.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const newUserId = inviteData.user.id;

    // 2) Insert into client_users
    const { error: linkError } = await adminClient
      .from("client_users")
      .insert({ user_id: newUserId, client_id: clientId });

    if (linkError && !linkError.message?.includes("duplicate")) {
      console.error("Error linking client_user:", linkError);
    }

    // 3) Ensure 'client' role is assigned (trigger should handle this, but be safe)
    await adminClient.from("user_roles").upsert(
      { user_id: newUserId, role: "client" },
      { onConflict: "user_id,role" }
    );

    return new Response(JSON.stringify({
      success: true,
      userId: newUserId,
      message: "User invited and linked to client",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error("invite-user error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
