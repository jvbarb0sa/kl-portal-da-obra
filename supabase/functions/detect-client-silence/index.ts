import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DAY_MS = 24 * 60 * 60 * 1000;

function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) added++;
  }
  return d;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Auth: accept service role (cron/manual server invocation) OR an authenticated internal user JWT.
  // The Supabase anon key is intentionally public (compiled into the frontend), so it MUST NOT
  // be accepted as authorization for this endpoint.
  const authHeader = req.headers.get("Authorization") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  let authorized = false;
  if (token && token === serviceKey) {
    authorized = true;
  } else if (token) {
    try {
      const authClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
      );
      const { data: claimsData } = await authClient.auth.getClaims(token);
      const userId = claimsData?.claims?.sub as string | undefined;
      if (userId) {
        const adminClient = createClient(
          Deno.env.get("SUPABASE_URL")!,
          serviceKey,
          { auth: { persistSession: false } },
        );
        const { data: isInternal } = await adminClient.rpc("has_role", {
          _user_id: userId,
          _role: "internal",
        });
        if (isInternal === true) authorized = true;
      }
    } catch (_) { /* fall through to 401 */ }
  }
  if (!authorized) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Parse body (optional)
  let dryRun = false;
  let thresholdDays = 7;
  try {
    const body = await req.json().catch(() => ({}));
    if (typeof body?.dryRun === "boolean") dryRun = body.dryRun;
    if (typeof body?.thresholdDays === "number" && body.thresholdDays > 0 && body.thresholdDays <= 90) {
      thresholdDays = Math.floor(body.thresholdDays);
    }
  } catch (_) { /* no body */ }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    serviceKey,
    { auth: { persistSession: false } },
  );

  const now = new Date();
  const thresholdMs = thresholdDays * DAY_MS;

  // 1) Active projects only
  const { data: projects, error: projErr } = await supabase
    .from("projects")
    .select("id, name, client_id, status")
    .in("status", ["active", "cooling", "risk"]);
  if (projErr) {
    return new Response(JSON.stringify({ error: projErr.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let alertsSent = 0;
  const results: Array<Record<string, unknown>> = [];

  for (const project of projects ?? []) {
    // 2) Recent alert? skip
    const sevenAgoIso = new Date(now.getTime() - 7 * DAY_MS).toISOString();
    const { data: recentAlert } = await supabase
      .from("silence_alerts")
      .select("id")
      .eq("project_id", project.id)
      .gte("sent_at", sevenAgoIso)
      .limit(1)
      .maybeSingle();
    if (recentAlert) {
      results.push({ project_id: project.id, skipped: "recent_alert" });
      continue;
    }

    // 3) Last visible activity (max across signals)
    const [updatesRes, docsRes, callsRes, stagesRes] = await Promise.all([
      supabase.from("updates").select("created_at")
        .eq("project_id", project.id).eq("is_client_visible", true)
        .order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("documents").select("uploaded_at")
        .eq("project_id", project.id)
        .order("uploaded_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("calls").select("date")
        .eq("project_id", project.id).eq("status", "completed")
        .order("date", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("stages").select("end_date")
        .eq("project_id", project.id).eq("status", "completed")
        .order("end_date", { ascending: false }).limit(1).maybeSingle(),
    ]);

    const candidates = [
      updatesRes.data?.created_at,
      docsRes.data?.uploaded_at,
      callsRes.data?.date,
      stagesRes.data?.end_date,
    ].filter(Boolean).map((d) => new Date(d as string).getTime());

    if (candidates.length === 0) {
      results.push({ project_id: project.id, skipped: "no_activity_history" });
      continue;
    }
    const lastActivityMs = Math.max(...candidates);
    const silentMs = now.getTime() - lastActivityMs;
    if (silentMs < thresholdMs) {
      results.push({ project_id: project.id, skipped: "within_threshold", days_silent: Math.floor(silentMs / DAY_MS) });
      continue;
    }

    const daysSilent = Math.floor(silentMs / DAY_MS);
    const promisedReturn = addBusinessDays(now, 2);
    const promisedFmt = promisedReturn.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

    if (dryRun) {
      results.push({ project_id: project.id, would_alert: true, days_silent: daysSilent });
      alertsSent++;
      continue;
    }

    // 4) Recipients: client_users for this client + internal users
    const [clientUsersRes, internalUsersRes] = await Promise.all([
      supabase.from("client_users").select("user_id").eq("client_id", project.client_id),
      supabase.from("user_roles").select("user_id").eq("role", "internal"),
    ]);

    const clientUserIds = (clientUsersRes.data ?? []).map((r) => r.user_id);
    const internalUserIds = (internalUsersRes.data ?? []).map((r) => r.user_id);

    const clientTitle = "Sua obra está com a gente";
    const clientBody = `Faz ${daysSilent} dias sem novidades visíveis em ${project.name}. Vamos conversar com a equipe responsável e trazer uma atualização até ${promisedFmt}.`;
    const internalTitle = `Silêncio em ${project.name}: ${daysSilent}d sem atualização visível`;
    const internalBody = `Cliente foi avisado. Promessa de retorno enviada até ${promisedFmt}.`;

    const notifications = [
      ...clientUserIds.map((uid) => ({
        user_id: uid, type: "system", priority: "high",
        title: clientTitle, body: clientBody,
        deep_link: `/client/projects/${project.id}`,
        project_id: project.id,
        metadata: { source: "silence_alert", days_silent: daysSilent, promised_return: promisedReturn.toISOString() },
      })),
      ...internalUserIds.map((uid) => ({
        user_id: uid, type: "system", priority: "normal",
        title: internalTitle, body: internalBody,
        deep_link: `/internal/projects/${project.id}`,
        project_id: project.id,
        metadata: { source: "silence_alert", days_silent: daysSilent, promised_return: promisedReturn.toISOString() },
      })),
    ];

    if (notifications.length > 0) {
      const { error: notifErr } = await supabase.from("notifications").insert(notifications);
      if (notifErr) {
        results.push({ project_id: project.id, error: notifErr.message });
        continue;
      }
    }

    const { error: alertErr } = await supabase.from("silence_alerts").insert({
      project_id: project.id,
      client_id: project.client_id,
      days_silent: daysSilent,
      last_activity_at: new Date(lastActivityMs).toISOString(),
      promised_return_at: promisedReturn.toISOString(),
    });
    if (alertErr) {
      results.push({ project_id: project.id, error: alertErr.message });
      continue;
    }

    alertsSent++;
    results.push({
      project_id: project.id,
      alerted: true,
      days_silent: daysSilent,
      client_recipients: clientUserIds.length,
      internal_recipients: internalUserIds.length,
    });
  }

  return new Response(JSON.stringify({
    checked: projects?.length ?? 0,
    alerts_sent: alertsSent,
    threshold_days: thresholdDays,
    dry_run: dryRun,
    results,
  }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});