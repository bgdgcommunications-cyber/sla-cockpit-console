// Netlify Function: Roleplay Practice, reached at POST /api/roleplay.
// The work happens in netlify/roleplay/handler.mjs; this file only connects it
// to Netlify (environment variables, request size, rate limit).

import { handleRoleplay } from '../roleplay/handler.mjs';

const MAX_BODY_BYTES = 64 * 1024;

const ENV_NAMES = ['GEMINI_API_KEY', 'ROLEPLAY_ACCESS_CODE', 'GEMINI_MODEL_CHAT', 'GEMINI_MODEL_FEEDBACK', 'GEMINI_THINKING_LEVEL'];

export default async (req) => {
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return Response.json({ error: 'bad_request', detail: 'Request too large.' }, { status: 413 });
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'bad_request', detail: 'Request must be JSON.' }, { status: 400 });
  }
  const env = Object.fromEntries(ENV_NAMES.map(name => [name, Netlify.env.get(name)]));
  try {
    const { status, json } = await handleRoleplay(body, env);
    return Response.json(json, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    console.error('roleplay: unexpected error');
    return Response.json({ error: 'unavailable' }, { status: 500 });
  }
};

export const config = {
  path: '/api/roleplay',
  method: 'POST',
  // At most 20 requests per minute from one visitor (a fast learner sends about 4).
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
