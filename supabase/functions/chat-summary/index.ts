import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) return json({ error: "Unauthorized" }, 401);
    const userId = userData.user.id;

    const body = await req.json().catch(() => null);
    const conversationId = typeof body?.conversationId === "string" ? body.conversationId : null;
    if (!conversationId) return json({ error: "conversationId is required" }, 400);

    const serviceClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: membership } = await serviceClient
      .from("conversation_members")
      .select("user_id")
      .eq("conversation_id", conversationId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!membership) return json({ error: "Forbidden" }, 403);

    const { data: rawMessages, error: msgErr } = await serviceClient
      .from("messages")
      .select("type, content, file_name, sender_id, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(80);
    if (msgErr) return json({ error: msgErr.message }, 500);

    const ordered = (rawMessages || []).reverse();
    if (ordered.length === 0) return json({ summary: "Sem mensagens para resumir." });

    const ids = Array.from(new Set(ordered.map((m: any) => m.sender_id).filter(Boolean)));
    const { data: profs } = await serviceClient
      .from("profiles")
      .select("id, full_name")
      .in("id", ids);
    const nameMap = new Map<string, string>();
    (profs || []).forEach((p: any) => nameMap.set(p.id, p.full_name || "Usuário"));

    const transcript = ordered
      .map((m: any) => {
        const name = nameMap.get(m.sender_id) || "Usuário";
        const time = new Date(m.created_at).toLocaleString("pt-BR", {
          day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
        });
        if (m.type === "text") return `[${time}] ${name}: ${m.content || ""}`;
        return `[${time}] ${name}: (anexou ${m.file_name || m.type})`;
      })
      .join("\n");

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "LOVABLE_API_KEY not configured" }, 500);

    const systemPrompt = `Você é um assistente de coordenação de obra da KL Engenharia. Resuma a conversa de forma operacional, em português, formato Markdown enxuto, sem floreio. Estrutura obrigatória:

**Contexto** — uma frase do que está sendo tratado.
**Decisões** — bullets do que foi acordado (omita a seção se nada foi decidido).
**Pendências** — bullets do que ficou em aberto, com responsável quando explícito (omita se não houver).
**Próximos passos** — bullets de ações concretas (omita se não houver).
**Riscos / dúvidas** — bullets se houver pontos não resolvidos.

Regras:
- Não invente informações.
- Não cite carimbos de hora.
- Use no máximo 6 bullets por seção.
- Se a conversa for trivial, retorne apenas: "Sem itens relevantes para registrar."`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Transcrição:\n\n${transcript}` },
        ],
      }),
    });

    if (aiResp.status === 429) return json({ error: "Rate limit. Tente novamente em alguns instantes." }, 429);
    if (aiResp.status === 402) return json({ error: "Créditos de IA esgotados." }, 402);
    if (!aiResp.ok) {
      const t = await aiResp.text();
      console.error("AI gateway error:", aiResp.status, t);
      return json({ error: "Falha ao gerar resumo" }, 500);
    }

    const data = await aiResp.json();
    const summary: string = data?.choices?.[0]?.message?.content?.trim()
      || "Sem itens relevantes para registrar.";
    return json({ summary });
  } catch (err) {
    console.error("chat-summary error:", err);
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
