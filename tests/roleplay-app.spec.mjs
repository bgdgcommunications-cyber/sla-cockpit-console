// Browser checks for the Roleplay Practice app (site/index.html, built by npm run build).
// The page is served at a pretend web address, and /api/roleplay is answered by a
// stand-in for the server, so no AI credits are used and nothing leaves the computer.
import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_HTML = () => readFileSync(join(ROOT, 'site', 'index.html'), 'utf8');
const ORIGIN = 'https://roleplay.test';
const APP = `${ORIGIN}/`;
const STORAGE_KEY = 'roleplay-practice:state';

const SCENARIO = {
  title: 'Late delivery call',
  setting: 'You call a client whose order is two weeks late.',
  characterName: 'Dana Brooks',
  characterRole: 'purchasing manager at a fictional retailer',
  characterStyle: 'Polite but firm.',
  learnerRole: 'You are an account manager at a packaging supplier.',
  goal: 'Agree on a new delivery date.',
  openingLine: 'Hi, thanks for calling. I was hoping for an update on our order.',
  usefulPhrases: ["I'm afraid…", 'Would it help if…'],
  successSignals: ['A new date is agreed.']
};

// Each test gets `api`: set api.answer = (body) => ({ status, json }) and read api.requests.
const test = base.extend({
  api: async ({}, use) => {
    await use({ requests: [], answer: () => ({ status: 200, json: { ok: true } }) });
  },
  page: async ({ page, context, api }, use) => {
    const problems = [];
    const outside = [];
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== ORIGIN) { outside.push(url.href); return route.abort(); }
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return route.fulfill({ status: 200, contentType: 'text/html', body: SITE_HTML() });
      }
      if (url.pathname === '/api/roleplay') {
        if (api.offline) return route.abort('internetdisconnected');
        const body = JSON.parse(route.request().postData() || '{}');
        api.requests.push(body);
        if (api.delay) await new Promise((r) => setTimeout(r, api.delay));
        const { status = 200, json } = api.answer(body);
        return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(json) });
      }
      return route.fulfill({ status: 404, body: 'Not found' });
    });
    page.on('pageerror', (err) => problems.push(`Page error: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        // The browser reports the stand-in server's error answers (401, 422, 503…) as console errors; those are expected.
        if (/Failed to load resource/.test(msg.text())) return;
        problems.push(`Console ${msg.type()}: ${msg.text()}`);
      }
    });
    await use(page);
    expect(problems, 'no page errors or console warnings').toEqual([]);
    expect(outside, 'no requests to outside websites').toEqual([]);
  }
});

async function openReady(page, { url = APP, level = 'B2' } = {}) {
  await page.goto(APP);
  await page.evaluate(([key, lvl]) => localStorage.setItem(key, JSON.stringify({ accessCode: 'demo-code', noticeAccepted: true, level: lvl })), [STORAGE_KEY, level]);
  await page.reload(); // so the page reads the saved access code
  if (url !== APP) await page.goto(url);
}

test('access code: a wrong code is refused, the right one leads to the notice', async ({ page, api }) => {
  api.answer = (body) => (body.accessCode === 'right-code' ? { json: { ok: true } } : { status: 401, json: { error: 'access_code' } });
  await page.goto(APP);
  await expect(page.locator('#rp-unlock')).toBeVisible();
  await expect(page.getByText('Enter the access code your trainer gave you.')).toBeVisible();

  await page.locator('#rp-code').fill('wrong');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.locator('#rp-status')).toHaveText("That access code didn't work. Please check it with your trainer.");
  await expect(page.locator('#rp-unlock')).toBeVisible();

  await page.locator('#rp-code').fill('right-code');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.locator('#rp-notice')).toBeVisible();
  await expect(page.locator('#rp-status')).toBeHidden();
  expect(api.requests.at(-1)).toEqual({ task: 'check', accessCode: 'right-code' });
});

test('first-use notice: Cancel explains, Accept starts, and both are remembered', async ({ page, api }) => {
  await page.goto(APP);
  await page.locator('#rp-code').fill('demo-code');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.locator('#rp-notice')).toContainText("Google's Gemini AI");
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByText("Roleplay Practice can only start once you've accepted this notice.")).toBeVisible();
  await expect(page.locator('#rp-setup')).toBeHidden();

  await page.reload();
  await expect(page.locator('#rp-notice')).toBeVisible(); // code remembered, notice not yet accepted
  await page.getByRole('button', { name: 'I Understand, Start' }).click();
  await expect(page.locator('#rp-setup')).toBeVisible();
  await page.reload();
  await expect(page.locator('#rp-setup')).toBeVisible();
  await expect(page.locator('#rp-unlock')).toBeHidden();
});

test('learner describes a situation and gets a scenario card', async ({ page, api }) => {
  api.answer = () => ({ json: { scenario: SCENARIO } });
  await openReady(page);
  await expect(page.getByRole('heading', { name: 'Describe your own situation' })).toBeVisible();
  await expect(page.locator('#rp-library')).toBeHidden();

  await page.getByRole('button', { name: 'B1' }).click();
  await expect(page.getByRole('button', { name: 'B1' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#rp-brief').fill('I must tell a client their order is late.');
  await expect(page.locator('#rp-brief-count')).toHaveText('41 / 1200');
  await page.getByRole('button', { name: 'Create My Scenario' }).click();

  const card = page.locator('#rp-scenario');
  await expect(card).toBeVisible();
  await expect(page.locator('#rp-scenario-title')).toHaveText('Late delivery call');
  await expect(page.locator('#rp-scenario-level')).toHaveText('CEFR B1');
  for (const label of ['Your situation', 'You are', "You're speaking to", 'Your goal', 'Useful phrases']) {
    await expect(page.locator('#rp-card-view').getByText(label, { exact: true })).toBeVisible();
  }
  await expect(card).toContainText('Dana Brooks, purchasing manager at a fictional retailer');
  await expect(card.locator('#rp-v-phrases li')).toHaveCount(2);
  // Trainer-only parts stay hidden for learners.
  await expect(page.locator('#rp-card-view').getByText('Signs of success', { exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Copy Learner Link' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Edit Scenario' })).toBeHidden();

  expect(api.requests.at(-1)).toEqual({ task: 'scenario', accessCode: 'demo-code', level: 'B1', source: 'learner', brief: 'I must tell a client their order is late.' });

  // The card survives a reload, and New Scenario goes back.
  await page.reload();
  await expect(page.locator('#rp-scenario-title')).toHaveText('Late delivery call');
  await page.getByRole('button', { name: 'New Scenario' }).click();
  await expect(page.locator('#rp-setup')).toBeVisible();
  await expect(page.locator('#rp-scenario')).toBeHidden();
});

test('AI text is shown as text, never run as code', async ({ page, api }) => {
  api.answer = () => ({ json: { scenario: { ...SCENARIO, title: '<img src=x onerror="window.hacked=1">Call' } } });
  await openReady(page);
  await page.locator('#rp-brief').fill('Anything');
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(page.locator('#rp-scenario-title')).toHaveText('<img src=x onerror="window.hacked=1">Call');
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test('approved messages: not usable, busy, offline, and a code that stopped working', async ({ page, api }) => {
  await openReady(page);
  const status = page.locator('#rp-status');

  api.answer = () => ({ status: 422, json: { error: 'not_usable', reason: 'This is not a workplace conversation.' } });
  await page.locator('#rp-brief').fill('Tell me a joke');
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(status).toHaveText('This is not a workplace conversation. Try describing a work conversation, such as a meeting, a call or a negotiation.');
  await expect(page.locator('#rp-brief')).toHaveValue('Tell me a joke'); // nothing lost

  api.answer = () => ({ status: 503, json: { error: 'busy' } });
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(status).toHaveText('The AI service is busy right now. Please wait a minute and try again.');

  api.offline = true;
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(status).toHaveText('Roleplay Practice needs an internet connection. Please check your connection and try again.');
  api.offline = false;

  api.answer = () => ({ status: 401, json: { error: 'access_code' } });
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(status).toHaveText("That access code didn't work. Please check it with your trainer.");
  await expect(page.locator('#rp-unlock')).toBeVisible();
});

test('trainer mode: brief, edit, copy a learner link that opens for the learner', async ({ page, api, browser }) => {
  api.answer = () => ({ json: { scenario: SCENARIO } });
  await openReady(page, { url: `${APP}?mode=trainer`, level: 'C1' });
  await expect(page.locator('#rp-mode-meta')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Trainer brief' })).toBeVisible();
  await page.locator('#rp-brief').fill('C1, negotiation with a supplier');
  await page.getByRole('button', { name: 'Create Scenario' }).click();
  expect(api.requests.at(-1).source).toBe('trainer');

  await expect(page.locator('#rp-card-view').getByText('Signs of success', { exact: true })).toBeVisible();
  await expect(page.locator('#rp-v-openingLine')).toHaveText(SCENARIO.openingLine);

  // Edit: an empty goal is refused, then a valid change is saved.
  await page.getByRole('button', { name: 'Edit Scenario' }).click();
  await page.locator('#rp-e-goal').fill('');
  await page.getByRole('button', { name: 'Save Changes' }).click();
  await expect(page.locator('#rp-edit-error')).toBeVisible();
  await page.locator('#rp-e-goal').fill('Agree on a new delivery date and a small discount.');
  await page.locator('#rp-e-title').fill('Late delivery: discount request');
  await page.locator('#rp-e-usefulPhrases').fill("I'm afraid…\nWould it help if…\nWhat if we…");
  await page.getByRole('button', { name: 'Save Changes' }).click();
  await expect(page.locator('#rp-scenario-title')).toHaveText('Late delivery: discount request');
  await expect(page.locator('#rp-v-phrases li')).toHaveCount(3);

  await page.getByRole('button', { name: 'Copy Learner Link' }).click();
  await expect(page.locator('#rp-link-box')).toBeVisible();
  await expect(page.locator('#rp-link-copied')).toHaveText(/Link copied\. Send it to your learner\.|Copy the link below and send it to your learner\./);
  const link = await page.locator('#rp-link').inputValue();
  expect(link.startsWith(`${APP}#s=`)).toBe(true);
  expect(link).not.toContain('mode=trainer');

  // The learner opens the link in their own browser (fresh storage, same stand-in server).
  const learnerContext = await browser.newContext();
  await learnerContext.route('**/*', (route) => (new URL(route.request().url()).origin === ORIGIN
    ? route.fulfill({ status: 200, contentType: 'text/html', body: SITE_HTML() }) : route.abort()));
  const learner = await learnerContext.newPage();
  await learner.goto(APP);
  await learner.evaluate((key) => localStorage.setItem(key, JSON.stringify({ accessCode: 'demo-code', noticeAccepted: true })), STORAGE_KEY);
  await learner.reload();
  await learner.goto(link); // same page, new address after "#": the app picks it up
  await expect(learner.locator('#rp-scenario-title')).toHaveText('Late delivery: discount request');
  await expect(learner.locator('#rp-scenario-level')).toHaveText('CEFR C1');
  await expect(learner.locator('#rp-v-goal')).toHaveText('Agree on a new delivery date and a small discount.');
  await expect(learner.getByRole('button', { name: 'Copy Learner Link' })).toBeHidden();
  expect(new URL(learner.url()).hash).toBe(''); // address tidied after reading the link
  await learnerContext.close();
});

test('a learner link also works before the access code is entered', async ({ page, api }) => {
  // Trainer's link, opened by a learner for the first time: code first, then notice, then the card.
  const payload = Buffer.from(JSON.stringify({ v: 1, level: 'B1', scenario: SCENARIO })).toString('base64url');
  await page.goto(`${APP}#s=${payload}`);
  await expect(page.locator('#rp-unlock')).toBeVisible();
  await page.locator('#rp-code').fill('demo-code');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await page.getByRole('button', { name: 'I Understand, Start' }).click();
  await expect(page.locator('#rp-scenario-title')).toHaveText('Late delivery call');
  await expect(page.locator('#rp-scenario-level')).toHaveText('CEFR B1');
});

test('a damaged link shows a clear message, and #level= sets the level', async ({ page }) => {
  await openReady(page, { url: `${APP}#s=not-a-real-scenario` });
  await expect(page.locator('#rp-status')).toHaveText("This scenario link doesn't work. Please ask your trainer for a new one.");
  await expect(page.locator('#rp-setup')).toBeVisible();

  await page.goto(`${APP}#level=C1`);
  await expect(page.getByRole('button', { name: 'C1' })).toHaveAttribute('aria-pressed', 'true');
});

test('works on a phone-sized screen without sideways scrolling', async ({ page, api }) => {
  api.answer = () => ({ json: { scenario: SCENARIO } });
  await page.setViewportSize({ width: 375, height: 760 });
  await openReady(page);
  await page.locator('#rp-brief').fill('Late order');
  await page.getByRole('button', { name: 'Create My Scenario' }).click();
  await expect(page.locator('#rp-scenario')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

// ---------------------------------------------------------------------------
// Phase 3: the conversation
// ---------------------------------------------------------------------------
function chatServer(api, overrides = {}) {
  let replies = 0;
  api.answer = (body) => {
    if (overrides[body.task]) return overrides[body.task](body);
    if (body.task === 'scenario') return { json: { scenario: SCENARIO } };
    if (body.task === 'reply') { replies += 1; return { json: { text: `Reply ${replies}`, ended: false } }; }
    if (body.task === 'rephrase') return { json: { text: 'Is there any news about our order?' } };
    if (body.task === 'hint') return { json: { starters: ["I'm calling to…", 'Unfortunately, the…'] } };
    return { json: { ok: true } };
  };
}

async function openWithScenario(page, extra = {}) {
  await page.goto(APP);
  await page.evaluate(([key, state]) => localStorage.setItem(key, JSON.stringify(state)),
    [STORAGE_KEY, { accessCode: 'demo-code', noticeAccepted: true, level: 'B1', scenario: SCENARIO, scenarioSource: 'learner', ...extra }]);
  await page.reload();
}

test('Start Roleplay shows the opening line and a compact card with the goal and phrases', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await expect(page.locator('#rp-chat')).toBeVisible();
  await expect(page.locator('#rp-transcript li')).toHaveCount(1);
  await expect(page.locator('#rp-transcript li').first()).toContainText('Dana Brooks');
  await expect(page.locator('#rp-transcript li').first()).toContainText(SCENARIO.openingLine);
  await expect(page.locator('#rp-turn-counter')).toHaveText('Message 1 of 12');
  await expect(page.getByRole('button', { name: 'Start Roleplay' })).toBeHidden();

  // Compact card: goal and useful phrases visible, the rest behind "Show full scenario".
  await expect(page.locator('#rp-v-goal')).toBeVisible();
  await expect(page.locator('#rp-v-phrases')).toBeVisible();
  await expect(page.locator('#rp-v-setting')).toBeHidden();
  await page.getByRole('button', { name: 'Show full scenario' }).click();
  await expect(page.locator('#rp-v-setting')).toBeVisible();
  await page.getByRole('button', { name: 'Hide full scenario' }).click();
  await expect(page.locator('#rp-v-setting')).toBeHidden();
});

test('Send: with the button and with Enter; Shift+Enter makes a new line', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  const box = page.locator('#rp-message');

  await box.fill('Hello, I call about your order.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-transcript li')).toHaveCount(3);
  await expect(page.locator('#rp-transcript li').nth(1)).toContainText('You');
  await expect(page.locator('#rp-transcript li').nth(2)).toHaveText(/Reply 1/);
  await expect(page.locator('#rp-turn-counter')).toHaveText('Message 2 of 12');
  expect(api.requests.at(-1)).toEqual({
    task: 'reply', accessCode: 'demo-code', level: 'B1', scenario: SCENARIO,
    messages: [{ role: 'learner', text: 'Hello, I call about your order.' }]
  });

  await box.click();
  await box.pressSequentially('Line one');
  await box.press('Shift+Enter');
  await box.pressSequentially('line two');
  await expect(page.locator('#rp-transcript li')).toHaveCount(3); // not sent yet
  await box.press('Enter');
  await expect(page.locator('#rp-transcript li')).toHaveCount(5);
  expect(api.requests.at(-1).messages.at(-1)).toEqual({ role: 'learner', text: 'Line one\nline two' });
  await expect(box).toHaveValue('');
});

test('Say That More Simply adds a simpler version, which is not sent back as history', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.getByRole('button', { name: 'Say That More Simply' }).click();
  const simpler = page.locator('#rp-transcript li').nth(1);
  await expect(simpler).toContainText('More simply');
  await expect(simpler).toContainText('Is there any news about our order?');
  expect(api.requests.at(-1)).toMatchObject({ task: 'rephrase', messages: [] });

  await page.locator('#rp-message').fill('Yes, the order is late.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-transcript li')).toHaveCount(4);
  expect(api.requests.at(-1).messages).toEqual([{ role: 'learner', text: 'Yes, the order is late.' }]);
});

test('Give Me a Hint shows sentence starters that go into the message box', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.getByRole('button', { name: 'Give Me a Hint' }).click();
  await expect(page.locator('#rp-hints')).toBeVisible();
  await expect(page.getByText('Sentence starters')).toBeVisible();
  await page.getByRole('button', { name: "I'm calling to…" }).click();
  await expect(page.locator('#rp-message')).toHaveValue("I'm calling to ");
  await expect(page.locator('#rp-message')).toBeFocused();
  await page.locator('#rp-message').pressSequentially('give you an update.');
  await page.locator('#rp-message').press('Enter');
  await expect(page.locator('#rp-hints')).toBeHidden();
  expect(api.requests.at(-1).messages.at(-1).text).toBe("I'm calling to give you an update.");
});

test('while waiting, buttons are disabled and the character is "typing"', async ({ page, api }) => {
  chatServer(api);
  api.delay = 800;
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.locator('#rp-message').fill('Hello');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-typing')).toHaveText('Dana Brooks is typing…');
  await expect(page.getByRole('button', { name: 'Give Me a Hint' })).toBeDisabled();
  await expect(page.locator('#rp-typing')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Give Me a Hint' })).toBeEnabled();
});

test('if a reply fails, the learner keeps their message and sees the approved message', async ({ page, api }) => {
  chatServer(api, { reply: () => ({ status: 503, json: { error: 'busy' } }) });
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.locator('#rp-message').fill('My carefully written answer.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-status')).toHaveText('The AI service is busy right now. Please wait a minute and try again.');
  await expect(page.locator('#rp-transcript li')).toHaveCount(1);
  await expect(page.locator('#rp-message')).toHaveValue('My carefully written answer.');
  await expect(page.locator('#rp-turn-counter')).toHaveText('Message 1 of 12');
});

test('the character can end the conversation; Start Again begins afresh', async ({ page, api }) => {
  chatServer(api, { reply: () => ({ json: { text: 'Great, thank you. Goodbye!', ended: true } }) });
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.locator('#rp-message').fill('We can deliver on Friday.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('The conversation has ended.')).toBeVisible();
  await expect(page.locator('#rp-send-form')).toBeHidden();
  await expect(page.locator('#rp-turn-counter')).toBeHidden();

  await page.reload(); // the ended conversation is remembered
  await expect(page.getByText('The conversation has ended.')).toBeVisible();
  await expect(page.locator('#rp-transcript li')).toHaveCount(3);

  await page.getByRole('button', { name: 'Start Again' }).click();
  await expect(page.locator('#rp-transcript li')).toHaveCount(1);
  await expect(page.locator('#rp-send-form')).toBeVisible();
});

test('End and Get Feedback ends the conversation; New Scenario clears it', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.locator('#rp-message').fill('Hello');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-transcript li')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('#rp-transcript li')).toHaveCount(3); // saved in this browser
  await page.getByRole('button', { name: 'End and Get Feedback' }).click();
  await expect(page.getByText('The conversation has ended.')).toBeVisible();
  await page.getByRole('button', { name: 'New Scenario' }).click();
  await expect(page.locator('#rp-chat')).toBeHidden();
  await expect(page.locator('#rp-setup')).toBeVisible();
});

test('the message limit is enforced without calling the server', async ({ page, api }) => {
  chatServer(api);
  const messages = [{ role: 'character', text: SCENARIO.openingLine, opening: true }];
  for (let i = 1; i <= 12; i++) {
    messages.push({ role: 'learner', text: `Message ${i}` });
    messages.push({ role: 'character', text: `Reply ${i}` });
  }
  await openWithScenario(page, { conversation: { messages, ended: false } });
  await expect(page.locator('#rp-turn-counter')).toHaveText('Message 12 of 12');
  const before = api.requests.length;
  await page.locator('#rp-message').fill('One more');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-status')).toHaveText("You've reached the message limit for this roleplay. Click End and Get Feedback to see how you did.");
  expect(api.requests.length).toBe(before);
});

test('trainers cannot edit the scenario during a roleplay', async ({ page, api }) => {
  chatServer(api);
  await openWithScenario(page);
  await page.goto(`${APP}?mode=trainer`);
  await expect(page.getByRole('button', { name: 'Edit Scenario' })).toBeVisible();
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await expect(page.getByRole('button', { name: 'Edit Scenario' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Copy Learner Link' })).toBeVisible();
});

test('the conversation fits a phone screen', async ({ page, api }) => {
  chatServer(api);
  await page.setViewportSize({ width: 375, height: 760 });
  await openWithScenario(page);
  await page.getByRole('button', { name: 'Start Roleplay' }).click();
  await page.locator('#rp-message').fill('A fairly long answer with averyveryverylongwordwithoutanyspacesatallthatmightoverflowthescreen');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('#rp-transcript li')).toHaveCount(3);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
