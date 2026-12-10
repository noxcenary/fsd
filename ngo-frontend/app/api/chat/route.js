// Server-side chat endpoint for the "Ask ReSource" widget.
//
// Credentials are resolved in this order:
//   1. AI_API_KEY / AI_GATEWAY_API_KEY  (local development, or an explicit key)
//   2. The Vercel OIDC token injected into every function invocation, which the
//      AI Gateway accepts as a bearer credential — so a Vercel deployment needs
//      no key at all.
//   3. No credentials → curated FAQ answers from lib/faq.js.
//
// The API key never reaches the browser: the widget only ever calls this route.

import { answerFromFaq, faqBrief } from "@/lib/faq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const GATEWAY_URL = (process.env.AI_BASE_URL || "https://ai-gateway.vercel.sh/v1").replace(/\/+$/, "");
const MODEL = process.env.AI_MODEL || "nvidia/nemotron-3.5-lightning-free";
const API_KEY = process.env.AI_API_KEY || process.env.AI_GATEWAY_API_KEY || "";

// This chat is public, so keep each visitor on a short leash. The counters live
// in memory, which is per serverless instance — good enough to stop casual
// abuse, not a substitute for a shared store at scale.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
const hits = new Map();

function clientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function rateLimited(key) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);

  // Opportunistic cleanup so the map can't grow forever.
  if (hits.size > 5000) {
    for (const [other, times] of hits) {
      if (!times.some((time) => now - time < WINDOW_MS)) hits.delete(other);
    }
  }

  return recent.length > MAX_REQUESTS;
}

const SYSTEM_PROMPT = `You are the assistant inside NGO ReSource, a platform where verified Indian NGOs share surplus resources and request what they lack.

Rules:
- Answer only questions about using NGO ReSource: registration, verification, rejected applications, requests/needs, resources, claims, dashboard and account access.
- Be concise: at most 3 short sentences or a handful of bullet points. Plain text only, no markdown tables or headings.
- Only state what the brief below says or what is visible on the public pages. If something is not covered, say you don't know and point to the Verification page or the contact link in the footer.
- Never invent review times, fees, legal requirements or contact details. Never promise that an application will be approved.
- If the user is asking for something outside the platform, politely redirect.
- Write in the same language the user writes in.

Verified facts:
${faqBrief()}`;

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim()
    )
    .slice(-8)
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, 2000),
    }));
}

function faqReply(question, { degraded = false } = {}) {
  const match = answerFromFaq(question);
  return {
    reply: match.answer,
    links: match.links,
    source: match.id ? "faq" : "fallback",
    ...(degraded ? { degraded: true } : {}),
  };
}

async function askGateway(history, credential) {
  const response = await fetch(`${GATEWAY_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${credential}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
      max_tokens: 320,
      temperature: 0.3,
    }),
    signal: AbortSignal.timeout(25000),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`[chat] gateway ${response.status}: ${detail.slice(0, 300)}`);
    return null;
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (typeof reply !== "string" || !reply.trim()) return null;
  return reply.trim().slice(0, 1600);
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const history = cleanMessages(body?.messages);
  const question = [...history].reverse().find((message) => message.role === "user")?.content;

  if (!question) {
    return Response.json({ error: "Ask a question to get started." }, { status: 400 });
  }

  const key = clientKey(request);
  if (rateLimited(key)) {
    return Response.json(
      { error: "You've sent a lot of messages. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  // The AI Gateway accepts the project's OIDC token as a bearer credential on
  // Vercel, so no API key is required for a deployment.
  const credential = API_KEY || request.headers.get("x-vercel-oidc-token") || "";

  if (!credential) {
    return Response.json(faqReply(question), { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const reply = await askGateway(history, credential);
    if (!reply) {
      // Rate limits, provider outages and safety blocks all land here. A saved
      // answer is better than an error message.
      return Response.json(faqReply(question, { degraded: true }), {
        headers: { "Cache-Control": "no-store" },
      });
    }

    const match = answerFromFaq(question);
    return Response.json(
      { reply, links: match.id ? match.links : [], source: "ai" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[chat] request failed:", error?.message || error);
    return Response.json(faqReply(question, { degraded: true }), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
