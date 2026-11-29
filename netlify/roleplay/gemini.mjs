// =========================================================================
// ROLEPLAY PRACTICE: calling the Gemini API (server side)
// Uses the REST generateContent endpoint directly (no extra library).
// Docs: https://ai.google.dev/gemini-api/docs/generate-content/text-generation
// =========================================================================

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 25000;

export class GeminiError extends Error {
  constructor(code, message, status, detail = '') {
    super(message);
    this.code = code;     // 'busy' | 'setup' | 'blocked' | 'unavailable' | 'bad_output'
    this.status = status; // HTTP status from Gemini, when there was one
    this.detail = detail; // a short technical label for the logs, e.g. 'max_tokens'
  }
}

// The format value is the enum APPLICATION_JSON (GenerationConfig reference, ai.google.dev/api/generate-content);
// "application/json" was rejected live on November 29, 2026.
// Three request shapes, tried in this order when Gemini rejects the format (HTTP 400):
//   full:       thinking level + JSON response schema
//   noSchema:   thinking level only (the instructions still ask for JSON)
//   plain:      neither (for a model or setting that accepts neither)
function buildBody({ system, contents, schema, maxOutputTokens, thinkingLevel }, shape) {
  const generationConfig = { maxOutputTokens };
  if (shape !== 'plain' && thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };
  if (shape === 'full' && schema) generationConfig.responseFormat = { text: { mimeType: 'APPLICATION_JSON', schema } };
  return { systemInstruction: { parts: [{ text: system }] }, contents, generationConfig };
}

// The model's answer text, without any "thought" parts.
export function extractText(data) {
  const candidate = data && Array.isArray(data.candidates) ? data.candidates[0] : null;
  const parts = candidate && candidate.content && Array.isArray(candidate.content.parts) ? candidate.content.parts : [];
  return parts.filter(p => typeof p.text === 'string' && !p.thought).map(p => p.text).join('').trim();
}

// Tolerant JSON reading: accepts a ```json fence or extra text around the object.
export function parseJsonAnswer(text) {
  if (!text) throw new GeminiError('bad_output', 'Empty answer from Gemini.');
  const unfenced = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try {
    return JSON.parse(unfenced);
  } catch {
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try { return JSON.parse(unfenced.slice(start, end + 1)); } catch { /* fall through */ }
    }
  }
  throw new GeminiError('bad_output', 'Gemini did not return valid JSON.');
}

async function post(url, apiKey, body, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw new GeminiError('unavailable', 'Gemini took too long to answer.');
    throw new GeminiError('unavailable', 'Could not reach Gemini.');
  } finally {
    clearTimeout(timer);
  }
}

// Google's own explanation for a rejected request (for example "Unknown name ... at
// 'generation_config'"), shortened to one line of at most 300 characters.
async function rejectionReason(res) {
  try {
    const data = await res.json();
    const msg = data && data.error && typeof data.error.message === 'string' ? data.error.message : '';
    const clean = msg.replace(/\s+/g, ' ').trim().slice(0, 300);
    return clean ? ` (Google says: ${clean})` : '';
  } catch {
    return '';
  }
}

// Sends one request and returns the parsed JSON answer.
// If Gemini rejects the request format (HTTP 400, for example a model that
// doesn't accept a thinking level or a response schema), it retries once with
// a plain request and relies on the instructions to get JSON back.
export async function askGemini(request, { apiKey, model, fetchImpl = fetch, log = console }) {
  const url = `${API_ROOT}/${encodeURIComponent(model)}:generateContent`;
  let res = await post(url, apiKey, buildBody(request, 'full'), fetchImpl);
  for (const shape of ['noSchema', 'plain']) {
    if (res.status !== 400) break;
    // Logged so a setup problem (model, thinking level, schema) shows up in the Netlify logs,
    // with Google's short explanation of what it rejected (about the request format, not the conversation).
    log.error(`roleplay gemini: HTTP 400 from ${model}, retrying as ${shape}${await rejectionReason(res)}`);
    res = await post(url, apiKey, buildBody(request, shape), fetchImpl);
  }
  if (res.status === 429) throw new GeminiError('busy', 'Gemini rate limit or quota reached.', 429);
  if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) {
    throw new GeminiError('setup', `Gemini refused the request (HTTP ${res.status}). Check the API key, billing and model name.`, res.status);
  }
  if (!res.ok) throw new GeminiError('unavailable', `Gemini error (HTTP ${res.status}).`, res.status);

  let data;
  try { data = await res.json(); } catch { throw new GeminiError('bad_output', 'Gemini sent an unreadable answer.'); }
  if (data && data.promptFeedback && data.promptFeedback.blockReason) {
    throw new GeminiError('blocked', 'Gemini declined to answer this request.');
  }
  const candidate = data && Array.isArray(data.candidates) ? data.candidates[0] : null;
  if (candidate && (candidate.finishReason === 'SAFETY' || candidate.finishReason === 'PROHIBITED_CONTENT')) {
    throw new GeminiError('blocked', 'Gemini declined to answer this request.');
  }
  if (candidate && candidate.finishReason === 'MAX_TOKENS') {
    // The answer was cut off (often because thinking used up the output budget).
    throw new GeminiError('bad_output', 'Gemini ran out of output tokens.', undefined, 'max_tokens');
  }
  return parseJsonAnswer(extractText(data));
}
