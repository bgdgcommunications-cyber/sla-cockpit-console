// Netlify Function: Roleplay Practice, reached at POST /api/roleplay.
// The work happens in netlify/roleplay/handler.mjs; this file only connects it
// to Netlify (environment variables, request size, rate limit).

import { handleRoleplay } from '../roleplay/handler.mjs';

const MAX_BODY_BYTES = 64 * 1024;
// A spoken answer (Speak, voice v2) is sent as base64 audio: up to about 60 seconds.
const MAX_AUDIO_BODY_BYTES = 2600 * 1024;

const ENV_NAMES = [
  'GEMINI_API_KEY', 'ROLEPLAY_ACCESS_CODES', 'ROLEPLAY_ACCESS_CODE', 'ROLEPLAY_TRAINER_CODE', 'ROLEPLAY_SIGNING_SECRET',
  'ROLEPLAY_DAILY_LIMIT', 'GEMINI_MODEL_CHAT', 'GEMINI_MODEL_FEEDBACK', 'GEMINI_THINKING_LEVEL', 'GEMINI_MODEL_SPEECH'
];

export default async (req) => {
  const text = await req.text();
  const bytes = Buffer.byteLength(text, 'utf8');
  const tooLarge = Response.json({ error: 'bad_request', detail: 'Request too large.' }, { status: 413 });
  if (bytes > MAX_AUDIO_BODY_BYTES) return tooLarge;
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'bad_request', detail: 'Request must be JSON.' }, { status: 400 });
  }
  // Only a recording may be larger than 64 KB.
  if (bytes > MAX_BODY_BYTES && !(body && body.task === 'transcribe')) return tooLarge;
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
  // At most 120 requests per minute from one internet address. A fast learner sends
  // about 4 a minute, and a whole training room shares one address, so this leaves
  // room for a class of about 25. Cost is controlled by the daily limit per access
  // code (usage.mjs) and by the spending cap on the Google side.
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
