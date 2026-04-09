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
 * 
 * For now, marks notifications as email_sent=true.
 * When Lovable Emails is configured, it will send actual emails.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Fetch unprocessed high/critical notifications
    const { data: notifications, error } = await supabase
      .from("notifications")
      .select("id, user_id, type, priority, title, body, deep_link, project_id, metadata")
      .in("priority", ["high", "critical"])
      .eq("email_sent", false)
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) {
      console.error("Failed to fetch notifications:", error);
      return new Response(JSON.stringify({ error: error.message }), {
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

    // Get user emails for notifications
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
      // For now, just log and mark as processed
      console.log(`[NOTIFY-EMAIL] ${notif.priority.toUpperCase()}: "${notif.title}" → ${profile?.full_name || notif.user_id}`);
      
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
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
