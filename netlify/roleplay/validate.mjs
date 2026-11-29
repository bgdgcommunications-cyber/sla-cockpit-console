// =========================================================================
// ROLEPLAY PRACTICE: request checks and limits (server side)
// Everything the browser sends is checked here before any of it reaches
// Gemini. Limits keep conversations short (cost) and stop the key being used
// as a general-purpose chatbot.
// =========================================================================

export const LEVELS = ['B1', 'B2', 'C1'];
// 'check' only confirms the access code (used by the Unlock button); it never calls Gemini.
// 'sign' signs a scenario edited in trainer mode (trainer code only); it never calls Gemini.
// 'transcribe' writes down a spoken answer; 'speak' reads a character's message aloud (voice, v2).
export const TASKS = ['check', 'sign', 'scenario', 'reply', 'rephrase', 'hint', 'feedback', 'transcribe', 'speak'];

// Voices for Listen: one per character voice type (Gemini prebuilt voices).
export const VOICES = ['female', 'male'];

// Used when a card has no character style (the field is optional).
export const DEFAULT_CHARACTER_STYLE = 'Professional and friendly.';

export const LIMITS = {
  briefChars: 1200,        // trainer brief or learner's description of their situation
  messageChars: 800,       // one learner message
  characterChars: 1500,    // one character message (sent back by the browser)
  maxLearnerTurns: 12,     // learner messages per roleplay
  fieldChars: 400,         // one scenario card text field
  listItems: 6,            // useful phrases, success signals
  listItemChars: 160,
  audioBytes: 1800000      // one spoken answer (about 60 seconds, recorded in the browser)
};

// Recording formats browsers produce, mapped to the names Gemini lists
// (https://ai.google.dev/gemini-api/docs/audio). Safari records MP4 audio (AAC), sent as M4A.
const AUDIO_TYPES = {
  'audio/webm': 'audio/webm',
  'audio/ogg': 'audio/ogg',
  'audio/mp4': 'audio/m4a',
  'audio/m4a': 'audio/m4a',
  'audio/x-m4a': 'audio/m4a',
  'audio/aac': 'audio/aac',
  'audio/mpeg': 'audio/mpeg',
  'audio/wav': 'audio/wav'
};

export class RequestError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function fail(message) {
  throw new RequestError('bad_request', message);
}

function cleanText(value, max, label, { required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) fail(`${label} is missing.`);
    return '';
  }
  if (typeof value !== 'string') fail(`${label} must be text.`);
  // Remove control characters except line breaks and tabs.
  const text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (required && !text) fail(`${label} is empty.`);
  if (text.length > max) fail(`${label} is too long (${text.length} characters, limit ${max}).`);
  return text;
}

function cleanList(value, label) {
  if (!Array.isArray(value)) fail(`${label} must be a list.`);
  if (value.length > LIMITS.listItems) fail(`${label} has too many items.`);
  return value.map((item, i) => cleanText(item, LIMITS.listItemChars, `${label} ${i + 1}`));
}

export function cleanLevel(value) {
  if (!LEVELS.includes(value)) fail('Level must be B1, B2 or C1.');
  return value;
}

// The scenario card travels to the browser and comes back with every request,
// so it is re-checked each time.
export const SCENARIO_FIELDS = [
  'title', 'setting', 'characterName', 'characterRole', 'characterStyle',
  'learnerRole', 'goal', 'openingLine'
];

export function cleanScenario(card) {
  if (!card || typeof card !== 'object' || Array.isArray(card)) fail('Scenario is missing.');
  const clean = {};
  for (const field of SCENARIO_FIELDS) {
    clean[field] = cleanText(card[field], LIMITS.fieldChars, `Scenario ${field}`, { required: field !== 'characterStyle' });
  }
  if (!clean.characterStyle) clean.characterStyle = DEFAULT_CHARACTER_STYLE;
  clean.usefulPhrases = cleanList(card.usefulPhrases || [], 'Useful phrases');
  clean.successSignals = cleanList(card.successSignals || [], 'Success signals');
  return clean;
}

// The character's voice type for Listen ('female' or 'male'). Not part of the signed card:
// changing it only changes which of two voices reads the message.
export function cleanVoice(value) {
  return VOICES.includes(value) ? value : 'female';
}

// A spoken answer recorded in the browser: { mimeType, data (base64) }.
export function cleanAudio(audio) {
  if (!audio || typeof audio !== 'object') fail('Recording is missing.');
  const base = typeof audio.mimeType === 'string' ? audio.mimeType.split(';')[0].trim().toLowerCase() : '';
  const mimeType = AUDIO_TYPES[base];
  if (!mimeType) fail('This recording format is not supported.');
  const data = typeof audio.data === 'string' ? audio.data : '';
  if (!data || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) fail('Recording is not valid.');
  if (Math.floor(data.length * 3 / 4) > LIMITS.audioBytes) {
    throw new RequestError('audio_too_long', 'This recording is too long.');
  }
  return { mimeType, data };
}

export function cleanMessages(messages, { requireLastFrom } = {}) {
  if (!Array.isArray(messages)) fail('Conversation must be a list.');
  if (messages.length > LIMITS.maxLearnerTurns * 2 + 2) fail('Conversation is too long.');
  let learnerTurns = 0;
  const clean = messages.map((m, i) => {
    if (!m || typeof m !== 'object') fail(`Message ${i + 1} is not valid.`);
    if (m.role !== 'learner' && m.role !== 'character') fail(`Message ${i + 1} has an unknown speaker.`);
    if (m.role === 'learner') learnerTurns += 1;
    const max = m.role === 'learner' ? LIMITS.messageChars : LIMITS.characterChars;
    const message = { role: m.role, text: cleanText(m.text, max, `Message ${i + 1}`) };
    if (m.role === 'learner' && m.spoken === true) message.spoken = true; // dictated with Speak
    return message;
  });
  if (learnerTurns > LIMITS.maxLearnerTurns) {
    throw new RequestError('turn_limit', 'This roleplay has reached its message limit.');
  }
  // An empty conversation counts as ending with the character: the opening line.
  const lastRole = clean.length ? clean[clean.length - 1].role : 'character';
  if (requireLastFrom && lastRole !== requireLastFrom) {
    fail(`The last message must be from the ${requireLastFrom}.`);
  }
  return { messages: clean, learnerTurns };
}

// Checks one request body and returns only the fields each task needs.
export function cleanRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('Request must be a JSON object.');
  const task = body.task;
  if (!TASKS.includes(task)) fail('Unknown task.');
  if (task === 'check') return { task };
  const level = cleanLevel(body.level);

  if (task === 'scenario') {
    const source = body.source === 'learner' ? 'learner' : 'trainer';
    return { task, level, source, brief: cleanText(body.brief, LIMITS.briefChars, 'Description') };
  }

  const scenario = cleanScenario(body.scenario);
  if (task === 'sign') return { task, level, scenario };
  const signature = typeof body.signature === 'string' ? body.signature.slice(0, 100) : '';
  if (task === 'reply') {
    const { messages, learnerTurns } = cleanMessages(body.messages, { requireLastFrom: 'learner' });
    return { task, level, scenario, signature, messages, learnerTurns };
  }
  if (task === 'rephrase') {
    const { messages } = cleanMessages(body.messages, { requireLastFrom: 'character' });
    return { task, level, scenario, signature, messages };
  }
  if (task === 'hint') {
    const { messages } = cleanMessages(body.messages, { requireLastFrom: 'character' });
    return { task, level, scenario, signature, messages };
  }
  if (task === 'transcribe') {
    return { task, level, scenario, signature, audio: cleanAudio(body.audio) };
  }
  if (task === 'speak') {
    return { task, level, scenario, signature, voice: cleanVoice(body.voice),
      text: cleanText(body.text, LIMITS.characterChars, 'Message') };
  }
  // feedback
  const { messages, learnerTurns } = cleanMessages(body.messages);
  if (learnerTurns < 1) fail('There is nothing to give feedback on yet.');
  return { task, level, scenario, signature, messages, learnerTurns };
}
