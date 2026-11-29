// =========================================================================
// ROLEPLAY PRACTICE: request handling (server side)
// Kept separate from the Netlify wrapper so it can be tested with stand-ins
// for Gemini and for the usage store (tests/server/roleplay.test.mjs).
//
// Order of checks for every request:
//   1. the access code (one per organization, plus the trainer code)
//   2. the request itself (validate.mjs: tasks, levels, lengths, speakers)
//   3. the scenario card: issued and signed by this server, or a ready-made one
//   4. the daily usage limit for that access code
//   5. only then, Gemini
//
// Privacy: no conversation is stored. Learner text is passed to Gemini and the
// answer is returned. Logs record only error codes and the access code's label
// (an organization name such as "acme"), never what a learner wrote.
// =========================================================================

import { cleanRequest, cleanScenario, cleanVoice, RequestError, LIMITS } from './validate.mjs';
import { askGemini, askGeminiSpeech, GeminiError } from './gemini.mjs';
import { readAccessCodes, matchAccessCode, signScenario, verifyScenario } from './auth.mjs';
import { dailyLimit, utcDay, cutoffDay, netlifyUsageCounter } from './usage.mjs';
import {
  scenarioPrompt, SCENARIO_SCHEMA, replyPrompt, REPLY_SCHEMA, rephrasePrompt,
  hintPrompt, HINT_SCHEMA, feedbackPrompt, FEEDBACK_SCHEMA,
  transcribePrompt, TRANSCRIBE_SCHEMA, VOICE_NAMES, speechStyle
} from './prompts.mjs';

// Defaults, changeable without code through Netlify environment variables.
// Prices checked on https://ai.google.dev/gemini-api/docs/pricing (Nov 28, 2026).
export const DEFAULTS = {
  chatModel: 'gemini-3.1-flash-lite',  // scenarios, replies, hints: fast and low-cost
  feedbackModel: 'gemini-3.5-flash',   // feedback report: stronger model, one call per roleplay
  thinkingLevel: 'low',
  // Listen (voice, v2): tried in this order; a model that doesn't exist is skipped.
  // Names checked on https://ai.google.dev/gemini-api/docs/generate-content/speech-generation (Nov 29, 2026).
  speechModels: ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']
};

const THINKING_LEVELS = ['minimal', 'low', 'medium', 'high'];
const GEMINI_TASKS = ['scenario', 'reply', 'rephrase', 'hint', 'feedback', 'transcribe', 'speak'];

const str = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const list = (value, count, max) => (Array.isArray(value) ? value : [])
  .map(v => str(v, max)).filter(Boolean).slice(0, count);

function normalizeScenario(raw) {
  const card = {
    title: str(raw.title, LIMITS.fieldChars),
    setting: str(raw.setting, LIMITS.fieldChars),
    characterName: str(raw.characterName, LIMITS.fieldChars),
    characterRole: str(raw.characterRole, LIMITS.fieldChars),
    characterStyle: str(raw.characterStyle, LIMITS.fieldChars),
    learnerRole: str(raw.learnerRole, LIMITS.fieldChars),
    goal: str(raw.goal, LIMITS.fieldChars),
    openingLine: str(raw.openingLine, LIMITS.fieldChars),
    usefulPhrases: list(raw.usefulPhrases, LIMITS.listItems, LIMITS.listItemChars),
    successSignals: list(raw.successSignals, LIMITS.listItems, LIMITS.listItemChars)
  };
  const missing = ['title', 'setting', 'characterName', 'characterRole', 'learnerRole', 'goal', 'openingLine']
    .filter(f => !card[f]);
  if (missing.length) throw new GeminiError('bad_output', `Scenario card incomplete: ${missing.join(', ')}.`);
  try {
    // The same cleaning the server applies to every card it receives, so the
    // signature matches when the browser sends this card back.
    return cleanScenario(card);
  } catch {
    throw new GeminiError('bad_output', 'Scenario card not usable.');
  }
}

function normalizeFeedback(raw) {
  return {
    summary: str(raw.summary, 600),
    strengths: list(raw.strengths, 3, 400),
    canDo: (Array.isArray(raw.canDo) ? raw.canDo : [])
      .map(c => ({ scale: str(c && c.scale, 120), statement: str(c && c.statement, 400) }))
      .filter(c => c.scale && c.statement).slice(0, 3),
    priorities: (Array.isArray(raw.priorities) ? raw.priorities : [])
      .map(p => ({ learnerSaid: str(p && p.learnerSaid, 400), betterVersion: str(p && p.betterVersion, 400), why: str(p && p.why, 300) }))
      .filter(p => p.learnerSaid && p.betterVersion).slice(0, 3),
    nextStep: str(raw.nextStep, 400),
    trainerNote: str(raw.trainerNote, 800)
  };
}

const ERROR_STATUS = { busy: 503, setup: 502, blocked: 422, unavailable: 502, bad_output: 502 };

// Returns { status, json }.
// deps: fetchImpl (stand-in for fetch), log, usage (stand-in usage counter), now (a Date).
export async function handleRoleplay(body, env, { fetchImpl = fetch, log = console, usage = null, now = new Date() } = {}) {
  const codes = readAccessCodes(env);
  if (!env.GEMINI_API_KEY || !codes.length) return { status: 503, json: { error: 'not_set_up' } };
  const access = body && typeof body === 'object' ? matchAccessCode(body.accessCode, codes) : null;
  if (!access) return { status: 401, json: { error: 'access_code' } };

  let req;
  try {
    req = cleanRequest(body);
  } catch (err) {
    if (err instanceof RequestError) {
      const status = { turn_limit: 409, audio_too_long: 413 }[err.code] || 400;
      return { status, json: { error: err.code, detail: err.message } };
    }
    throw err;
  }

  if (req.task === 'check') return { status: 200, json: { ok: true, trainer: access.trainer } };

  if (req.task === 'sign') {
    if (!access.trainer) return { status: 403, json: { error: 'trainer_only' } };
    return { status: 200, json: { scenario: req.scenario, signature: signScenario(env, req.level, req.scenario) } };
  }

  if (req.task !== 'scenario' && !verifyScenario(env, req.level, req.scenario, req.signature, cleanScenario)) {
    log.error(`roleplay ${req.task}: unsigned scenario [${access.label}]`);
    return { status: 403, json: { error: 'unsigned' } };
  }

  // Daily limit per access code. If the usage store can't be reached, the request
  // goes ahead (and the problem is logged): Google's spending cap is the backstop.
  if (GEMINI_TASKS.includes(req.task)) {
    try {
      const counter = usage || await netlifyUsageCounter();
      const day = utcDay(now);
      const used = await counter.count(access.label, day);
      if (used >= dailyLimit(env)) {
        log.error(`roleplay ${req.task}: daily limit reached [${access.label}]`);
        return { status: 429, json: { error: 'daily_limit' } };
      }
      // First request of the day for this code: delete its records older than 90 days (Q30).
      if (used === 0 && counter.prune) await counter.prune(access.label, cutoffDay(now));
      await counter.record(access.label, day, req.task);
    } catch {
      log.error(`roleplay ${req.task}: usage store unavailable [${access.label}]`);
    }
  }

  const thinkingLevel = THINKING_LEVELS.includes(env.GEMINI_THINKING_LEVEL) ? env.GEMINI_THINKING_LEVEL : DEFAULTS.thinkingLevel;
  const chat = { apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL_CHAT || DEFAULTS.chatModel, fetchImpl, log };
  const strong = { apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL_FEEDBACK || DEFAULTS.feedbackModel, fetchImpl, log };

  try {
    if (req.task === 'scenario') {
      const p = scenarioPrompt(req);
      const raw = await askGemini({ system: p.system, contents: [{ role: 'user', parts: [{ text: p.user }] }],
        schema: SCENARIO_SCHEMA, maxOutputTokens: 2048, thinkingLevel }, chat);
      if (raw && raw.usable === false) return { status: 422, json: { error: 'not_usable', reason: str(raw.reason, 300) } };
      const scenario = normalizeScenario(raw || {});
      const signature = signScenario(env, req.level, scenario);
      // The voice type travels with the card but isn't signed (it only picks a voice for Listen).
      return { status: 200, json: { scenario: { ...scenario, characterVoice: cleanVoice(raw && raw.characterVoice) }, signature } };
    }

    if (req.task === 'reply') {
      const p = replyPrompt({ ...req, maxLearnerTurns: LIMITS.maxLearnerTurns });
      const raw = await askGemini({ system: p.system, contents: p.contents, schema: REPLY_SCHEMA,
        maxOutputTokens: 1024, thinkingLevel }, chat);
      const text = str(raw && raw.text, LIMITS.characterChars);
      if (!text) throw new GeminiError('bad_output', 'Empty character reply.');
      const ended = !!(raw && raw.ended === true) || req.learnerTurns >= LIMITS.maxLearnerTurns;
      return { status: 200, json: { text, ended } };
    }

    if (req.task === 'rephrase') {
      const p = rephrasePrompt(req);
      const raw = await askGemini({ system: p.system, contents: [{ role: 'user', parts: [{ text: p.user }] }],
        schema: REPLY_SCHEMA, maxOutputTokens: 1024, thinkingLevel }, chat);
      const text = str(raw && raw.text, LIMITS.characterChars);
      if (!text) throw new GeminiError('bad_output', 'Empty rephrased message.');
      return { status: 200, json: { text } };
    }

    if (req.task === 'hint') {
      const p = hintPrompt(req);
      const raw = await askGemini({ system: p.system, contents: [{ role: 'user', parts: [{ text: p.user }] }],
        schema: HINT_SCHEMA, maxOutputTokens: 512, thinkingLevel }, chat);
      const starters = list(raw && raw.starters, 3, 160);
      if (!starters.length) throw new GeminiError('bad_output', 'No sentence starters.');
      return { status: 200, json: { starters } };
    }

    if (req.task === 'transcribe') {
      // The recording goes to Gemini and is not kept; only its text comes back.
      const raw = await askGemini({ system: transcribePrompt(req),
        contents: [{ role: 'user', parts: [{ inlineData: req.audio }, { text: 'Write down what the learner said.' }] }],
        schema: TRANSCRIBE_SCHEMA, maxOutputTokens: 1024, thinkingLevel }, chat);
      const text = str(raw && raw.text, LIMITS.messageChars);
      if (!text) return { status: 422, json: { error: 'no_speech' } };
      return { status: 200, json: { text } };
    }

    if (req.task === 'speak') {
      const configured = env.GEMINI_MODEL_SPEECH ? [env.GEMINI_MODEL_SPEECH] : [];
      const models = [...new Set(configured.concat(DEFAULTS.speechModels))];
      const audio = await askGeminiSpeech({ text: req.text, voiceName: VOICE_NAMES[req.voice], style: speechStyle(req.level) },
        { apiKey: env.GEMINI_API_KEY, models, fetchImpl, log });
      return { status: 200, json: { audio } };
    }

    // feedback
    const p = feedbackPrompt(req);
    const request = { system: p.system, contents: [{ role: 'user', parts: [{ text: p.user }] }],
      schema: FEEDBACK_SCHEMA, maxOutputTokens: 4096, thinkingLevel };
    let raw;
    try {
      raw = await askGemini(request, strong);
    } catch (err) {
      // If the feedback model isn't available (wrong or retired name), use the conversation model.
      if (!(err instanceof GeminiError && err.status === 404) || strong.model === chat.model) throw err;
      log.error(`roleplay feedback: model ${strong.model} not found, using ${chat.model}`);
      raw = await askGemini(request, chat);
    }
    const feedback = normalizeFeedback(raw || {});
    if (!feedback.summary) throw new GeminiError('bad_output', 'Feedback summary missing.');
    return { status: 200, json: { feedback } };
  } catch (err) {
    if (err instanceof GeminiError) {
      // Error codes and the organization label only: never what the learner wrote.
      log.error(`roleplay ${req.task}: ${err.code}${err.detail ? `/${err.detail}` : ''}${err.status ? ` (HTTP ${err.status})` : ''} [${access.label}]`);
      return { status: ERROR_STATUS[err.code] || 502, json: { error: err.code } };
    }
    throw err;
  }
}
