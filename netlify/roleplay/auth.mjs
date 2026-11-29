// =========================================================================
// ROLEPLAY PRACTICE: access codes and signed scenario cards (server side)
//
// Access codes (Netlify environment variables, scope "Functions"):
//   ROLEPLAY_ACCESS_CODES   one code per organization: "label:code" pairs,
//                           separated by commas or new lines, e.g.
//                           "acme:Blue-Lantern-4821, beta:Quiet-River-7730"
//   ROLEPLAY_ACCESS_CODE    a single code (label "main"), still accepted
//   ROLEPLAY_TRAINER_CODE   Sam's own code (label "trainer"): works like an
//                           access code, and is the only code that can sign
//                           a scenario edited in trainer mode
// Spaces and line breaks around codes are ignored.
//
// Signed scenario cards: the browser sends the scenario card with every
// request, and the card's text goes into the AI's instructions. To stop
// anyone rewriting those instructions, the server only accepts cards it
// issued itself (signed with a secret only the server knows), or one of the
// ready-made scenarios in library.mjs.
// The secret is ROLEPLAY_SIGNING_SECRET if set, otherwise it is derived
// from GEMINI_API_KEY. Changing either makes older learner links stop working.
// =========================================================================

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { SCENARIO_FIELDS } from './validate.mjs';
import { LIBRARY, LEGACY_LEARNER_ROLES } from './library.mjs';

const LABEL_PATTERN = /^[a-z0-9][a-z0-9_-]{0,30}$/i;

// Returns [{ label, code, trainer }] from the environment.
export function readAccessCodes(env) {
  const codes = [];
  const add = (label, code, trainer = false) => {
    const cleanCode = String(code || '').trim();
    const cleanLabel = String(label || '').trim().toLowerCase();
    if (cleanCode && LABEL_PATTERN.test(cleanLabel)) codes.push({ label: cleanLabel, code: cleanCode, trainer });
  };
  String(env.ROLEPLAY_ACCESS_CODES || '').split(/[,\n]/).forEach(pair => {
    const i = pair.indexOf(':');
    if (i > 0) add(pair.slice(0, i), pair.slice(i + 1));
  });
  if (env.ROLEPLAY_ACCESS_CODE) add('main', env.ROLEPLAY_ACCESS_CODE);
  if (env.ROLEPLAY_TRAINER_CODE) add('trainer', env.ROLEPLAY_TRAINER_CODE, true);
  return codes;
}

const digest = text => createHash('sha256').update(String(text)).digest();

// Compares the given code with every configured code, in constant time each.
// Returns the matching entry, or null.
export function matchAccessCode(given, codes) {
  const g = digest(typeof given === 'string' ? given.trim() : '');
  let found = null;
  for (const entry of codes) {
    if (timingSafeEqual(g, digest(entry.code)) && !found) found = entry;
  }
  return found;
}

function signingKey(env) {
  if (env.ROLEPLAY_SIGNING_SECRET) return String(env.ROLEPLAY_SIGNING_SECRET);
  return createHmac('sha256', String(env.GEMINI_API_KEY || '')).update('roleplay-card-signing-v1').digest('hex');
}

// The exact text that is signed: the level and every field of the cleaned card, in a fixed order.
function canonical(level, card) {
  return JSON.stringify([level, SCENARIO_FIELDS.map(f => card[f]), card.usefulPhrases, card.successSignals]);
}

export function signScenario(env, level, card) {
  return createHmac('sha256', signingKey(env)).update(canonical(level, card)).digest('base64url');
}

export function isLibraryScenario(level, card, cleanScenario) {
  const target = canonical(level, card);
  return LIBRARY.some(item => {
    if (canonical(item.level, cleanScenario(item.scenario)) === target) return true;
    const legacy = LEGACY_LEARNER_ROLES[item.scenario.title];
    return !!legacy && canonical(item.level, cleanScenario({ ...item.scenario, learnerRole: legacy })) === target;
  });
}

export function verifyScenario(env, level, card, signature, cleanScenario) {
  if (isLibraryScenario(level, card, cleanScenario)) return true;
  if (typeof signature !== 'string' || !signature || signature.length > 100) return false;
  const expected = digest(signScenario(env, level, card));
  return timingSafeEqual(expected, digest(signature));
}
