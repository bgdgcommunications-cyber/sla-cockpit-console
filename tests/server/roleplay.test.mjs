// Checks for the Roleplay Practice server function, using a stand-in for
// Gemini, so no credits are used and no internet is needed.
// Run: npm run test:server   (Node's built-in test runner)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRoleplay, DEFAULTS } from '../../netlify/roleplay/handler.mjs';
import { parseJsonAnswer, extractText } from '../../netlify/roleplay/gemini.mjs';
import { LIMITS } from '../../netlify/roleplay/validate.mjs';

const ENV = { GEMINI_API_KEY: 'test-key', ROLEPLAY_ACCESS_CODE: 'practice-2026' };
const quietLog = { error: () => {} };

const SCENARIO = {
  title: 'Late delivery call',
  setting: 'You call a client whose order is two weeks late.',
  characterName: 'Dana Brooks',
  characterRole: 'purchasing manager at a fictional retailer',
  characterStyle: 'Polite but firm.',
  learnerRole: 'Account manager at a packaging supplier.',
  goal: 'Agree on a new delivery date.',
  openingLine: 'Hi, thanks for calling. I was hoping for an update on our order.',
  usefulPhrases: ['I\'m afraid…', 'Would it help if…'],
  successSignals: ['A new date is agreed.']
};

// A stand-in for fetch: records each call and answers with the given replies in turn.
function fakeGemini(...replies) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body), headers: init.headers });
    const r = replies[Math.min(calls.length - 1, replies.length - 1)];
    const status = r.status || 200;
    const payload = r.json !== undefined ? r.json
      : { candidates: [{ content: { parts: [{ text: typeof r.answer === 'string' ? r.answer : JSON.stringify(r.answer) }] }, finishReason: 'STOP' }] };
    return { status, ok: status >= 200 && status < 300, json: async () => payload };
  };
  return { fetchImpl, calls };
}

const run = (body, fake, env = ENV) => handleRoleplay(body, env, { fetchImpl: fake.fetchImpl, log: quietLog });

test('refuses when the key or access code is not set up', async () => {
  const fake = fakeGemini({ answer: {} });
  const r = await run({ accessCode: 'x', task: 'hint' }, fake, {});
  assert.equal(r.status, 503);
  assert.equal(r.json.error, 'not_set_up');
  assert.equal(fake.calls.length, 0);
});

test('refuses a wrong access code without calling Gemini', async () => {
  const fake = fakeGemini({ answer: {} });
  const r = await run({ accessCode: 'wrong', task: 'scenario', level: 'B1', brief: 'x' }, fake);
  assert.equal(r.status, 401);
  assert.equal(r.json.error, 'access_code');
  assert.equal(fake.calls.length, 0);
});

test('check: confirms a correct access code without calling Gemini', async () => {
  const fake = fakeGemini({ answer: {} });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'check' }, fake);
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  assert.equal(fake.calls.length, 0);
});

test('rejects bad levels, unknown tasks and over-long messages', async () => {
  const fake = fakeGemini({ answer: {} });
  assert.equal((await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'scenario', level: 'A1', brief: 'x' }, fake)).status, 400);
  assert.equal((await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'write-my-email', level: 'B1' }, fake)).status, 400);
  const long = 'a'.repeat(LIMITS.messageChars + 1);
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: long }] }, fake);
  assert.equal(r.status, 400);
  assert.equal(fake.calls.length, 0);
});

test('stops a roleplay that is over the message limit', async () => {
  const fake = fakeGemini({ answer: {} });
  const messages = [];
  for (let i = 0; i <= LIMITS.maxLearnerTurns; i++) {
    messages.push({ role: 'learner', text: `Message ${i}` });
    messages.push({ role: 'character', text: 'OK.' });
  }
  messages.pop();
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B2', scenario: SCENARIO, messages }, fake);
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'turn_limit');
  assert.equal(fake.calls.length, 0);
});

test('scenario: builds a card from a brief and sends the key only in the header', async () => {
  const fake = fakeGemini({ answer: { usable: true, reason: '', ...SCENARIO } });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'scenario', level: 'B1', source: 'trainer',
    brief: 'B1 sales manager, client unhappy about a late delivery' }, fake);
  assert.equal(r.status, 200);
  assert.equal(r.json.scenario.title, SCENARIO.title);
  assert.equal(fake.calls.length, 1);
  const call = fake.calls[0];
  assert.match(call.url, new RegExp(`/models/${DEFAULTS.chatModel}:generateContent$`));
  assert.equal(call.headers['x-goog-api-key'], 'test-key');
  assert.ok(!call.url.includes('test-key'), 'key never in the URL');
  assert.equal(call.body.generationConfig.thinkingConfig.thinkingLevel, 'low');
  assert.match(call.body.systemInstruction.parts[0].text, /CEFR B1/);
});

test('scenario: an unusable description gets a friendly reason', async () => {
  const fake = fakeGemini({ answer: { usable: false, reason: 'This is not a workplace conversation.' } });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'scenario', level: 'B2', brief: 'Tell me a joke' }, fake);
  assert.equal(r.status, 422);
  assert.equal(r.json.error, 'not_usable');
  assert.match(r.json.reason, /workplace/);
});

test('reply: sends the conversation in order, starting with the opening line', async () => {
  const fake = fakeGemini({ answer: { text: 'I see. When can you deliver?', ended: false } });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: 'Hello, I call about your order.' }] }, fake);
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { text: 'I see. When can you deliver?', ended: false });
  const contents = fake.calls[0].body.contents;
  assert.equal(contents[0].role, 'user');
  assert.equal(contents[1].role, 'model');
  assert.match(contents[1].parts[0].text, /hoping for an update/);
  assert.equal(contents[2].role, 'user');
  assert.equal(contents[2].parts[0].text, 'Hello, I call about your order.');
});

test('reply: the last allowed message always ends the roleplay', async () => {
  const fake = fakeGemini({ answer: { text: 'Thanks, goodbye.', ended: false } });
  const messages = [];
  for (let i = 0; i < LIMITS.maxLearnerTurns; i++) {
    messages.push({ role: 'learner', text: `Message ${i}` });
    if (i < LIMITS.maxLearnerTurns - 1) messages.push({ role: 'character', text: 'OK.' });
  }
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B2', scenario: SCENARIO, messages }, fake);
  assert.equal(r.status, 200);
  assert.equal(r.json.ended, true);
  assert.match(fake.calls[0].body.systemInstruction.parts[0].text, /last exchange allowed/);
});

test('rephrase and hint work on the opening line', async () => {
  const fake = fakeGemini({ answer: { text: 'Sure. Is there news about our order?', ended: false } });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'rephrase', level: 'B2', scenario: SCENARIO, messages: [] }, fake);
  assert.equal(r.status, 200);
  assert.match(r.json.text, /news about our order/);

  const fake2 = fakeGemini({ answer: { starters: ['I\'m calling to…', 'Unfortunately, the…', 'We can…', 'Extra one…'] } });
  const h = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'hint', level: 'B1', scenario: SCENARIO, messages: [] }, fake2);
  assert.equal(h.status, 200);
  assert.equal(h.json.starters.length, 3);
});

test('feedback: uses the stronger model and returns a tidy report', async () => {
  const fake = fakeGemini({ answer: {
    summary: 'You kept the call polite and reached a new date.',
    strengths: ['You apologized clearly: "I\'m sorry for the delay."'],
    canDo: [{ scale: 'Goal-oriented online transactions and collaboration', statement: 'You can explain a problem and agree on a solution.' }],
    priorities: [{ learnerSaid: 'I call about your order', betterVersion: 'I\'m calling about your order', why: 'Use -ing for something happening now.' }],
    nextStep: 'Offer two options next time.',
    trainerNote: 'Present simple for ongoing actions (L1 transfer).',
    extraField: 'ignored'
  } });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'feedback', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: 'I call about your order' }, { role: 'character', text: 'OK.' }] }, fake);
  assert.equal(r.status, 200);
  assert.match(fake.calls[0].url, new RegExp(`/models/${DEFAULTS.feedbackModel}:generateContent$`));
  assert.equal(r.json.feedback.priorities.length, 1);
  assert.equal(r.json.feedback.extraField, undefined);
  assert.match(fake.calls[0].body.contents[0].parts[0].text, /Dana Brooks: Hi, thanks for calling/);
});

test('feedback: refuses an empty conversation', async () => {
  const fake = fakeGemini({ answer: {} });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'feedback', level: 'B1', scenario: SCENARIO, messages: [] }, fake);
  assert.equal(r.status, 400);
});

test('falls back to a plain request when Gemini rejects the request format', async () => {
  const fake = fakeGemini({ status: 400, json: { error: { message: 'bad field' } } },
    { answer: '```json\n{"text": "Hello again.", "ended": false}\n```' });
  const r = await run({ accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: 'Hi' }] }, fake);
  assert.equal(r.status, 200);
  assert.equal(r.json.text, 'Hello again.');
  assert.equal(fake.calls.length, 2);
  assert.equal(fake.calls[1].body.generationConfig.thinkingConfig, undefined);
  assert.equal(fake.calls[1].body.generationConfig.responseFormat, undefined);
});

test('maps Gemini problems to clear error codes', async () => {
  const body = { accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B1', scenario: SCENARIO, messages: [{ role: 'learner', text: 'Hi' }] };
  assert.equal((await run(body, fakeGemini({ status: 429, json: {} }))).json.error, 'busy');
  assert.equal((await run(body, fakeGemini({ status: 403, json: {} }))).json.error, 'setup');
  assert.equal((await run(body, fakeGemini({ status: 500, json: {} }))).json.error, 'unavailable');
  assert.equal((await run(body, fakeGemini({ json: { promptFeedback: { blockReason: 'SAFETY' } } }))).json.error, 'blocked');
  assert.equal((await run(body, fakeGemini({ answer: 'not json at all' }))).json.error, 'bad_output');
});

test('never logs conversation content', async () => {
  const lines = [];
  const body = { accessCode: ENV.ROLEPLAY_ACCESS_CODE, task: 'reply', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: 'My secret client is Zorblax Industries' }] };
  await handleRoleplay(body, ENV, { fetchImpl: fakeGemini({ status: 500, json: {} }).fetchImpl, log: { error: l => lines.push(l) } });
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('Zorblax'));
});

test('JSON reading helpers', () => {
  assert.deepEqual(parseJsonAnswer('Here you go: {"a": 1} thanks'), { a: 1 });
  assert.equal(extractText({ candidates: [{ content: { parts: [{ text: 'thinking…', thought: true }, { text: '{"x":2}' }] } }] }), '{"x":2}');
});
