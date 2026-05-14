import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function escapeHtml(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // --- Auth: verify JWT ---
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const callerId = claimsData.claims.sub;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // --- Input validation ---
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const projectId = (body as any)?.projectId;
    if (!projectId || typeof projectId !== 'string' || projectId.length > 100) {
      return new Response(JSON.stringify({ error: 'projectId required (string, max 100 chars)' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // --- Authorization: verify caller can access this project ---
    const { data: accessibleIds } = await supabase.rpc('accessible_project_ids', { _user_id: callerId });
    if (!accessibleIds || !accessibleIds.includes(projectId)) {
      return new Response(JSON.stringify({ error: 'Forbidden: no access to this project' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch project data — only needed columns
    const { data: project } = await supabase
      .from('projects')
      .select('id, name, status, start_date, deadline, budget, spent, client_id')
      .eq('id', projectId)
      .single();

    if (!project) {
      return new Response(JSON.stringify({ error: 'Project not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: client } = await supabase.from('clients').select('company').eq('id', project.client_id).single();
    const { data: stages } = await supabase.from('stages').select('name, status, progress, start_date, end_date, order').eq('project_id', projectId).order('order');
    const { data: updates } = await supabase.from('updates').select('title, content, created_at').eq('project_id', projectId).eq('is_client_visible', true).order('created_at', { ascending: false }).limit(10);
    const { data: approvals } = await supabase.from('approvals').select('title, status, created_at').eq('project_id', projectId).order('created_at', { ascending: false });
    const { data: photos } = await supabase.from('project_photos').select('url, caption').eq('project_id', projectId).order('created_at', { ascending: false }).limit(20);

    // Calculate progress
    const completedStages = (stages || []).filter((s: any) => s.status === 'completed').length;
    const totalStages = (stages || []).length;
    const progress = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

    // Generate HTML report
    const now = new Date();
    const formatDate = (d: string) => {
      const date = new Date(d);
      return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    };

    const stagesHtml = (stages || []).map((s: any) => {
      const statusLabel: Record<string, string> = { pending: 'Pendente', in_progress: 'Em Progresso', completed: 'Concluída', blocked: 'Bloqueada' };
      const statusColor: Record<string, string> = { pending: '#6b7280', in_progress: '#f59e0b', completed: '#22c55e', blocked: '#ef4444' };
      return `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${escapeHtml(s.name)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">
            <span style="color:${statusColor[s.status] || '#6b7280'};font-weight:600;">${statusLabel[s.status] || s.status}</span>
          </td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:monospace;">${s.progress}%</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:monospace;">${formatDate(s.start_date)} → ${formatDate(s.end_date)}</td>
        </tr>`;
    }).join('');

    const updatesHtml = (updates || []).slice(0, 5).map((u: any) => `
      <div style="padding:10px 0;border-bottom:1px solid #f3f4f6;">
        <p style="font-size:13px;font-weight:600;color:#1f2937;margin:0;">${escapeHtml(u.title)}</p>
        <p style="font-size:12px;color:#6b7280;margin:4px 0 0;">
          ${formatDate(u.created_at)}${u.content ? ', ' + escapeHtml(u.content.substring(0, 120)) + (u.content.length > 120 ? '...' : '') : ''}
        </p>
      </div>
    `).join('');

    const approvalsHtml = (approvals || []).map((a: any) => {
      const statusLabel: Record<string, string> = { pending: '⏳ Pendente', approved: '✓ Aprovado', rejected: '✗ Rejeitado' };
      const statusColor: Record<string, string> = { pending: '#f59e0b', approved: '#22c55e', rejected: '#ef4444' };
      return `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${escapeHtml(a.title)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">
            <span style="color:${statusColor[a.status]};font-weight:600;">${statusLabel[a.status]}</span>
          </td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;font-family:monospace;">${formatDate(a.created_at)}</td>
        </tr>`;
    }).join('');

    const photosHtml = (photos || []).slice(0, 8).map((p: any) => `
      <div style="display:inline-block;width:23%;margin:1%;vertical-align:top;">
        <img src="${escapeHtml(p.url)}" style="width:100%;height:120px;object-fit:cover;border-radius:6px;border:1px solid #e5e7eb;" />
        ${p.caption ? `<p style="font-size:10px;color:#6b7280;margin:4px 0 0;text-align:center;">${escapeHtml(p.caption)}</p>` : ''}
      </div>
    `).join('');

    const daysLeft = Math.ceil((new Date(project.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const daysColor = daysLeft < 0 ? '#ef4444' : daysLeft < 30 ? '#f59e0b' : '#22c55e';

    const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><title>Relatório: ${escapeHtml(project.name)}</title></head>
    <body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:800px;margin:0 auto;padding:40px 24px;color:#1f2937;background:#fff;">
      
      <!-- Header -->
      <div style="border-bottom:3px solid #e8472a;padding-bottom:20px;margin-bottom:30px;">
        <h1 style="font-size:24px;font-weight:800;color:#1f2937;margin:0;letter-spacing:-0.5px;">${escapeHtml(project.name)}</h1>
        <p style="font-size:13px;color:#6b7280;margin:6px 0 0;">${escapeHtml(client?.company || '')} · Relatório gerado em ${formatDate(now.toISOString())}</p>
      </div>

      <!-- KPIs -->
      <div style="display:flex;gap:16px;margin-bottom:30px;">
        <div style="flex:1;padding:16px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">
          <p style="font-size:11px;color:#6b7280;margin:0;text-transform:uppercase;font-weight:600;">Progresso</p>
          <p style="font-size:28px;font-weight:800;color:#1f2937;margin:4px 0 0;font-family:monospace;">${progress}%</p>
          <p style="font-size:11px;color:#6b7280;margin:2px 0 0;">${completedStages} de ${totalStages} etapas</p>
        </div>
        <div style="flex:1;padding:16px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">
          <p style="font-size:11px;color:#6b7280;margin:0;text-transform:uppercase;font-weight:600;">Prazo</p>
          <p style="font-size:16px;font-weight:700;color:${daysColor};margin:4px 0 0;font-family:monospace;">${daysLeft < 0 ? Math.abs(daysLeft) + 'd atrasado' : daysLeft + ' dias'}</p>
          <p style="font-size:11px;color:#6b7280;margin:2px 0 0;">Entrega: ${formatDate(project.deadline)}</p>
        </div>
        <div style="flex:1;padding:16px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">
          <p style="font-size:11px;color:#6b7280;margin:0;text-transform:uppercase;font-weight:600;">Status</p>
          <p style="font-size:16px;font-weight:700;color:#1f2937;margin:4px 0 0;">${escapeHtml(project.status)}</p>
          <p style="font-size:11px;color:#6b7280;margin:2px 0 0;">Início: ${formatDate(project.start_date)}</p>
        </div>
      </div>

      <!-- Stages -->
      <h2 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Etapas</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:30px;">
        <thead>
          <tr style="background:#f9fafb;">
            <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Etapa</th>
            <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Status</th>
            <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Progresso</th>
            <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Período</th>
          </tr>
        </thead>
        <tbody>${stagesHtml}</tbody>
      </table>

      <!-- Updates -->
      ${(updates || []).length > 0 ? `
        <h2 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Últimas Atualizações</h2>
        <div style="margin-bottom:30px;">${updatesHtml}</div>
      ` : ''}

      <!-- Approvals -->
      ${(approvals || []).length > 0 ? `
        <h2 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Aprovações</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:30px;">
          <thead>
            <tr style="background:#f9fafb;">
              <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Título</th>
              <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Status</th>
              <th style="text-align:left;padding:8px 12px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Data</th>
            </tr>
          </thead>
          <tbody>${approvalsHtml}</tbody>
        </table>
      ` : ''}

      <!-- Photos -->
      ${(photos || []).length > 0 ? `
        <h2 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">Registro Fotográfico</h2>
        <div style="margin-bottom:30px;">${photosHtml}</div>
      ` : ''}

      <!-- Footer -->
      <div style="border-top:1px solid #e5e7eb;padding-top:16px;margin-top:20px;">
        <p style="font-size:10px;color:#9ca3af;text-align:center;margin:0;">
          Relatório gerado automaticamente · ${formatDate(now.toISOString())} · KL Control System
        </p>
      </div>
    </body>
    </html>`;

    return new Response(JSON.stringify({ html, projectName: project.name }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
