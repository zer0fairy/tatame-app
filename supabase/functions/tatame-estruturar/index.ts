// Tatame · organiza a transcrição de um treino de jiu-jitsu em campos do diário.
// Chamada pelo app com o token do usuário logado. A chave da API do Claude fica
// no segredo ANTHROPIC_API_KEY do projeto Supabase, nunca no navegador.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const TIPOS = ["aula", "open_mat", "livre"];
const intOrNull = { anyOf: [{ type: "integer" }, { type: "null" }] };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["tipo", "duracao_min", "rolas", "finalizei", "finalizado", "intensidade", "tecnicas", "nota"],
  properties: {
    tipo: { type: "string", enum: [...TIPOS, "indefinido"] },
    duracao_min: intOrNull,
    rolas: intOrNull,
    finalizei: intOrNull,
    finalizado: intOrNull,
    intensidade: intOrNull,
    tecnicas: { type: "array", items: { type: "string" } },
    nota: { type: "string" },
  },
};

const SYSTEM = `Você organiza o relato falado de um treino de jiu-jitsu em campos de um diário.
O texto vem de reconhecimento de voz em português do Brasil e pode ter erros de transcrição; interprete com bom senso (ex.: "triangulo" = Triângulo, "rolas" = rounds de luta livre).
Campos:
- tipo: "aula" (aula com professor), "open_mat" (open mat) ou "livre" (treino livre). "indefinido" se não der para saber.
- duracao_min: duração total em minutos ("uma hora e meia" = 90). null se não foi dito.
- rolas: quantos rounds de luta (rolas) fez. null se não foi dito.
- finalizei: quantas vezes finalizou alguém. null se não foi dito.
- finalizado: quantas vezes foi finalizado / bateu. null se não foi dito.
- intensidade: 1 (leve, só drill) a 5 (pesado, ritmo de luta), só se o relato der pista. null caso contrário.
- tecnicas: técnicas e posições que a pessoa treinou ou usou. Quando corresponder a uma técnica do mapa dela, use exatamente o nome do mapa. Só crie um nome novo para algo claramente diferente de tudo no mapa. Coloque primeiro a técnica mais importante do relato.
- nota: uma ou duas frases curtas, em primeira pessoa, com o detalhe que vale lembrar (o ajuste que fez funcionar, onde travou). Use as palavras da pessoa. Vazio se não houver nada além dos números.
Nunca invente números que não foram ditos.`;

const clamp = (v: unknown, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : null;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "método não permitido" }, 405);

  // Só quem já tem perfil no Tatame usa a IA: a RLS garante que estranhos não têm perfil.
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: u } = await sb.auth.getUser();
  if (!u?.user) return json({ error: "faça login" }, 401);
  const { data: perfil } = await sb.from("tatame_perfil").select("user_id").eq("user_id", u.user.id).maybeSingle();
  if (!perfil) return json({ error: "sem acesso" }, 403);

  if (!Deno.env.get("ANTHROPIC_API_KEY")) return json({ error: "chave da IA não configurada" }, 503);

  let body: { texto?: string; tecnicas?: string[]; tipo?: string };
  try { body = await req.json(); } catch { return json({ error: "corpo inválido" }, 400); }
  const texto = String(body.texto ?? "").trim().slice(0, 6000);
  if (!texto) return json({ error: "texto vazio" }, 400);
  const mapa = (Array.isArray(body.tecnicas) ? body.tecnicas : []).map(String).slice(0, 300);

  const client = new Anthropic();
  let resp;
  try {
    resp = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: "user",
        content: `Técnicas no mapa da pessoa:\n${mapa.map((n) => `- ${n}`).join("\n") || "(nenhuma)"}\n\n` +
          `Tipo marcado no app: ${body.tipo ?? "não informado"}\n\nRelato:\n${texto}`,
      }],
    } as never);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: "IA ocupada, tente de novo" }, 429);
    if (e instanceof Anthropic.AuthenticationError) return json({ error: "chave da IA inválida" }, 503);
    if (e instanceof Anthropic.APIError) return json({ error: `IA indisponível (${e.status ?? "rede"})` }, 502);
    return json({ error: "IA indisponível" }, 502);
  }

  // deno-lint-ignore no-explicit-any
  const r = resp as any;
  if (r.stop_reason === "refusal") return json({ error: "a IA não processou esse texto" }, 422);
  const txt = (r.content ?? []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("");
  let out;
  try { out = JSON.parse(txt); } catch { return json({ error: "resposta da IA incompleta" }, 502); }

  return json({
    tipo: TIPOS.includes(out.tipo) ? out.tipo : null,
    duracao_min: clamp(out.duracao_min, 1, 600),
    rolas: clamp(out.rolas, 0, 50),
    finalizei: clamp(out.finalizei, 0, 50),
    finalizado: clamp(out.finalizado, 0, 50),
    intensidade: clamp(out.intensidade, 1, 5),
    tecnicas: [...new Set((Array.isArray(out.tecnicas) ? out.tecnicas : []).map((s: unknown) => String(s).trim()).filter(Boolean))].slice(0, 12),
    nota: String(out.nota ?? "").trim().slice(0, 500),
  });
});
