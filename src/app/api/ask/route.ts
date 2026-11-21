import { retrieve, type Passage } from '@/lib/ai/bm25';
import { getIndex } from '@/lib/ai/corpus';
import { LIMITS, sanitizeInput, systemPrompt, userMessage, type AskMode } from '@/lib/ai/prompt';
import { getAssistant, getSettings } from '@/lib/content';
import { clientIp, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type HistoryItem = { role: 'user' | 'assistant'; content: string };

const encoder = new TextEncoder();
const line = (obj: unknown) => encoder.encode(`${JSON.stringify(obj)}\n`);

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

function cleanHistory(raw: unknown): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const items = raw
    .slice(-LIMITS.historyMessages)
    .map((m) => ({
      role: (m as HistoryItem)?.role === 'assistant' ? 'assistant' : 'user',
      content: sanitizeInput((m as HistoryItem)?.content, LIMITS.historyChars),
    }))
    .filter((m) => m.content) as HistoryItem[];
  // The API needs alternating turns that start with the visitor.
  const out: HistoryItem[] = [];
  for (const m of items) {
    if (!out.length && m.role !== 'user') continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += `\n${m.content}`;
    else out.push(m);
  }
  if (out.length && out[out.length - 1].role === 'user') out.pop();
  return out;
}

function sourcesOf(passages: Passage[]) {
  const seen = new Set<string>();
  return passages
    .filter((p) => !p.pinned)
    .filter((p) => (seen.has(p.url) ? false : (seen.add(p.url), true)))
    .slice(0, 4)
    .map((p) => ({ title: p.title, url: p.url }));
}

function retrievalResponse(passages: Passage[], question: string, reason: 'unconfigured' | 'unavailable') {
  const relevant = passages.filter((p) => !p.pinned || /contact|reach|email|hire/i.test(question)).slice(0, 4);
  const text = relevant.length
    ? reason === 'unconfigured'
      ? 'Here is what the site says about that:'
      : 'The assistant cannot write a full answer right now. These parts of the site match your question:'
    : 'Nothing published on the site matches that question. The Contact page is the best way to ask him directly (/contact).';
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        line({
          type: 'meta',
          mode: 'retrieval',
          sources: sourcesOf(relevant),
          excerpts: relevant.map((p) => ({ title: p.title, url: p.url, text: p.text.slice(0, 320) })),
          text,
        }),
      );
      controller.enqueue(line({ type: 'done' }));
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const [settings, assistant] = await Promise.all([getSettings(), getAssistant()]);
  if (!settings.sections.assistant || !assistant?.enabled) return json({ error: 'The assistant is turned off.' }, 404);

  const ip = clientIp(request.headers);
  const limit = await rateLimit(`ask:${ip}`, 12, 10 * 60);
  if (!limit.ok) {
    return json(
      { error: `You have asked a lot of questions in a short time. Try again in ${Math.ceil(limit.resetSeconds / 60)} minutes.` },
      429,
      { 'Retry-After': String(limit.resetSeconds) },
    );
  }

  const raw = await request.text();
  if (raw.length > 24_000) return json({ error: 'That request is too long.' }, 413);
  let body: { question?: unknown; mode?: unknown; history?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'The request could not be read.' }, 400);
  }

  const mode: AskMode = body.mode === 'job' ? 'job' : 'question';
  const question = sanitizeInput(body.question, mode === 'job' ? LIMITS.job : LIMITS.question);
  if (question.length < 2) return json({ error: 'Ask a question first.' }, 400);

  const index = await getIndex();
  const passages = retrieve(index, question, mode === 'job' ? 12 : 8);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return retrievalResponse(passages, question, 'unconfigured');

  const history = mode === 'job' ? [] : cleanHistory(body.history);
  let upstream: Response;
  try {
    upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: mode === 'job' ? 800 : 500,
        temperature: 0.2,
        stream: true,
        system: systemPrompt(settings.name, mode),
        messages: [...history, { role: 'user', content: userMessage(question, passages) }],
      }),
    });
  } catch {
    return retrievalResponse(passages, question, 'unavailable');
  }
  if (!upstream.ok || !upstream.body) {
    console.error('[ask] Upstream error', upstream.status, await upstream.text().catch(() => ''));
    return retrievalResponse(passages, question, 'unavailable');
  }

  const sources = sourcesOf(passages);
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(line({ type: 'meta', mode: 'ai', sources }));
      let buffer = '';
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';
          for (const event of events) {
            const data = event
              .split('\n')
              .filter((l) => l.startsWith('data:'))
              .map((l) => l.slice(5).trim())
              .join('');
            if (!data) continue;
            const parsed = JSON.parse(data) as { type: string; delta?: { type: string; text?: string }; error?: { message?: string } };
            if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta' && parsed.delta.text) {
              // House style: no em or en dashes.
              controller.enqueue(line({ type: 'text', value: parsed.delta.text.replace(/\s*[\u2013\u2014]\s*/g, ', ') }));
            } else if (parsed.type === 'error') {
              controller.enqueue(line({ type: 'error', message: 'The answer was interrupted. Please ask again.' }));
            }
          }
        }
      } catch {
        controller.enqueue(line({ type: 'error', message: 'The answer was interrupted. Please ask again.' }));
      }
      controller.enqueue(line({ type: 'done' }));
      controller.close();
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
}
