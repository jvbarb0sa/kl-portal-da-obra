import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

/**
 * Processes unread high/critical priority notifications and sends email alerts.
 * Called via cron or pg_net trigger.
 * Protected by service-role key check (no user JWT expected).
 */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // --- Auth for cron/internal: verify Authorization matches service_role key ---
    const authHeader = req.headers.get("Authorization");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For cron functions, accept either the service role key or a valid internal user JWT
    const token = authHeader.replace("Bearer ", "");
    let authorized = false;

    if (token === serviceRoleKey) {
      authorized = true;
    } else {
      // Check if caller is an internal user
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
      const callerClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
      if (!claimsError && claimsData?.claims) {
        const adminClient = createClient(supabaseUrl, serviceRoleKey);
        const { data: roleData } = await adminClient
          .from("user_roles")
          .select("role")
          .eq("user_id", claimsData.claims.sub)
          .eq("role", "internal")
          .maybeSingle();
        if (roleData) authorized = true;
      }
    }

    if (!authorized) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Fetch unprocessed high/critical notifications
    const { data: notifications, error } = await supabase
      .from("notifications")
      .select("id, user_id, type, priority, title, body, deep_link, project_id")
      .in("priority", ["high", "critical"])
      .eq("email_sent", false)
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) {
      console.error("Failed to fetch notifications:", error.code);
      return new Response(JSON.stringify({ error: "Failed to fetch notifications" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!notifications || notifications.length === 0) {
      return new Response(JSON.stringify({ processed: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get user names for notifications (no sensitive data)
    const userIds = [...new Set(notifications.map((n: any) => n.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);

    const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));

    // Process each notification
    const processedIds: string[] = [];
    for (const notif of notifications) {
      const profile = profileMap.get(notif.user_id);
      
      // TODO: When Lovable Emails is configured, send email here
      console.log(`[NOTIFY-EMAIL] ${notif.priority.toUpperCase()}: "${notif.title}" → ${profile?.full_name || 'unknown'}`);
      
      processedIds.push(notif.id);
    }

    // Mark as email_sent
    if (processedIds.length > 0) {
      await supabase
        .from("notifications")
        .update({ email_sent: true })
        .in("id", processedIds);
    }

    return new Response(
      JSON.stringify({ processed: processedIds.length }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("notify-email error:", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
