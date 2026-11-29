// =========================================================================
// ROLEPLAY PRACTICE: ready-made scenarios (the demo package)
// One copy, used by both sides:
// - the build puts it into the app page ("Choose a scenario");
// - the server accepts these cards without a signature, because it knows them.
// Demo content approved by Sam on November 28, 2026; to be adjusted later.
// Each card follows the approved scenario card format (R3) and the limits in
// validate.mjs (400 characters per field, 6 phrases or signs, 160 characters each).
// =========================================================================

// Fix 4 (November 29, 2026): "You are" removed from learnerRole, as the card already shows it.
// The earlier wording stays accepted, so roleplays started before the change keep working.
export const LEGACY_LEARNER_ROLES = {
  'Rescheduling a client meeting': 'You are a project coordinator at an engineering company in Lyon.',
  'Negotiating a deadline extension': 'You are the project lead at the marketing agency running the campaign.',
  'Defending a training budget': 'You are the head of learning and development at Calderon Group.'
};

export const LIBRARY = [
  {
    level: 'B1',
    scenario: {
      title: 'Rescheduling a client meeting',
      setting: 'You have a meeting with a client on Thursday at 10:00, but you now have to visit a construction site that day. You call the client to move the meeting.',
      characterName: 'Mark Davies',
      characterVoice: 'male', // Listen (voice, v2); not part of the signed card
      characterRole: 'office manager at Northgate Logistics, a transport company',
      characterStyle: 'Friendly and patient, but busy. He is only free on a few days next week.',
      learnerRole: 'A project coordinator at an engineering company in Lyon.',
      goal: "Move Thursday's meeting to another day and confirm the new date and time.",
      openingLine: 'Hello, Mark Davies speaking. How can I help you?',
      usefulPhrases: [
        "I'm calling about our meeting on Thursday.",
        "I'm sorry, but I can't come because…",
        'Would Monday or Tuesday work for you?',
        'Let me confirm: …',
        'Thank you for your understanding.'
      ],
      successSignals: [
        'A new date and time are agreed.',
        'The learner explains the reason politely and confirms the details.'
      ]
    }
  },
  {
    level: 'B2',
    scenario: {
      title: 'Negotiating a deadline extension',
      setting: "Your team is preparing a marketing campaign for a client's new product. A supplier delay means you need two more weeks. The client's launch date is close, so this is a sensitive call.",
      characterName: 'Jennifer Walsh',
      characterVoice: 'female', // Listen (voice, v2); not part of the signed card
      characterRole: 'head of communications at Brightway, a retail chain',
      characterStyle: 'Direct and results-focused, under pressure from her own management. Open to a reasonable compromise if she hears a clear plan.',
      learnerRole: 'The project lead at the marketing agency running the campaign.',
      goal: 'Get two extra weeks for the full campaign while keeping the client confident in your team.',
      openingLine: 'Hi, thanks for calling. I hope this is good news about the campaign?',
      usefulPhrases: [
        "I'd like to discuss the timeline for the campaign.",
        'The main reason is that…',
        'What if we delivered the social media part first, and…?',
        'I understand your concern, but…',
        'Could we agree on…?'
      ],
      successSignals: [
        'The learner explains the reason for the delay and offers a concrete plan.',
        'The client agrees to a new timeline or a compromise.'
      ]
    }
  },
  {
    level: 'C1',
    scenario: {
      title: 'Defending a training budget',
      setting: "You are asking the finance director to approve next year's budget for an English training program for 40 employees who work with international clients. Budgets are tight, and he has questioned training costs before.",
      characterName: 'Thomas Bennett',
      characterVoice: 'male', // Listen (voice, v2); not part of the signed card
      characterRole: 'finance director at Calderon Group, an engineering company',
      characterStyle: 'Analytical and courteous, but skeptical. He asks for figures, pushes back on vague claims and expects a measurable return.',
      learnerRole: 'The head of learning and development at Calderon Group.',
      goal: 'Persuade the finance director to approve the budget, or at least agree to a pilot with clear success measures.',
      openingLine: "Thanks for coming. I've read your proposal, and frankly I'm not convinced we need to spend this much on language training. Convince me.",
      usefulPhrases: [
        'If I may put this in context…',
        'The return on this investment would show in…',
        'I take your point, although…',
        "What I'd propose is a phased approach…",
        'Would you be open to a pilot, measured against…?'
      ],
      successSignals: [
        'The learner answers the cost objection with concrete benefits or measures.',
        'The director approves the budget or agrees to a pilot with clear success measures.'
      ]
    }
  }
];
