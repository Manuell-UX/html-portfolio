// The Bible helper's server. It keeps the Anthropic API key secret and streams the answer to the app.
// Runs as a Vercel function (Node 20 or later). Needs ANTHROPIC_API_KEY in the project's settings.
import Anthropic from '@anthropic-ai/sdk';
import { rules } from './_prompt.js';

// The web addresses whose pages may use the helper.
const APP_ORIGINS = ['https://dearfatherapp.com', 'https://manuell-ux.github.io'];
const MODEL = 'claude-opus-5-6';
const MAX_TURNS = 11;
const PER_WINDOW = 15; // questions per visitor
const WINDOW_MS = 10 * 60 * 1000;

// Slows down one visitor on one server instance. The real cost limit is the monthly
// spend limit set in the Anthropic Console.
const seen = new Map();
function tooMany(ip) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const times = (seen.get(ip) || []).filter(t => now - t < WINDOW_MS);
  times.push(now);
  seen.set(ip, times);
  return times.length > PER_WINDOW;
}

function valid(body) {
  const m = body?.messages;
  return ['en', 'fr', 'ht'].includes(body?.lang) && Array.isArray(m) && m.length > 0 && m.length <= MAX_TURNS &&
    m[0]?.role === 'user' && m.at(-1)?.role === 'user' &&
    m.every(t => ['user', 'assistant'].includes(t?.role) && typeof t.content === 'string' && t.content.trim() &&
      t.content.length <= (t.role === 'user' ? 3000 : 12000));
}

export default async function handler(req, res) {
  // Only the app's own pages may use the helper from a browser.
  const origin = req.headers.origin;
  if (!APP_ORIGINS.includes(origin)) return res.status(403).json({ error: 'failed' });
  res.setHeader('access-control-allow-origin', origin);
  res.setHeader('vary', 'origin');
  if (req.method === 'OPTIONS') { // the browser asks first whether it may send a question
    res.setHeader('access-control-allow-methods', 'POST');
    res.setHeader('access-control-allow-headers', 'content-type');
    res.setHeader('access-control-max-age', '86400');
    return res.status(204).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'failed' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'off' });
  if (!valid(req.body)) return res.status(400).json({ error: 'failed' });
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim())) return res.status(429).json({ error: 'busy' });

  const { lang, messages } = req.body;
  const line = o => res.write(JSON.stringify(o) + '\n');
  const start = () => {
    if (!res.headersSent) res.writeHead(200, { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' });
  };

  try {
    const client = new Anthropic();
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 8000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: rules(lang),
      messages: messages.map(({ role, content }) => ({ role, content })),
    });
    res.on('close', () => { if (!res.writableEnded) stream.abort(); });
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        start();
        line({ text: event.delta.text });
      }
    }
    const message = await stream.finalMessage();
    start();
    line(message.stop_reason === 'refusal' ? { error: 'refused' } : { done: true });
    res.end();
  } catch (err) {
    if (res.destroyed) return; // the person tapped Stop or closed the app
    const busy = err instanceof Anthropic.RateLimitError;
    // Log the kind of failure only, never what the person wrote.
    console.error('ask failed:', err instanceof Anthropic.APIError ? `${err.name} ${err.status}` : err?.name);
    if (!res.headersSent) return res.status(busy ? 429 : 502).json({ error: busy ? 'busy' : 'failed' });
    line({ error: busy ? 'busy' : 'failed' });
    res.end();
  }
}
