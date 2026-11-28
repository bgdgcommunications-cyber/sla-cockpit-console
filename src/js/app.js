    // =========================================================================
    // DATA & EVIDENCE CATALOGUE (All strings use backtick template literals)
    // =========================================================================
    const PRESETS = {
      finance: {
        name: `Claire M. · Corporate Finance`,
        cefr: `B2`,
        track: `20h`,
        industry: `Finance`,
        hoursDone: 6.0,
        errorCounts: { h_elision: 5, rhythm: 6, adverb: 4, makedo: 3 },
        islands: [
          {
            id: `isl-1`,
            title: `Q4 Variance & Margin Bridge`,
            body: `Our Q4 operating margin narrowed by 140 basis points, mainly due to delayed supplier rebates and higher FX hedging costs. However, core recurring revenue grew 9% year-on-year. Once the Q1 inventory adjustment clears, we expect cash conversion to normalize.`,
            bridge: `How sensitive is your current forecast to FX volatility in Q1?`,
            verified: true
          },
          {
            id: `isl-2`,
            title: `Audit Committee Clarification`,
            body: `Before we sign off on the statutory schedule, I want to verify two consolidation assumptions. Specifically, we need to confirm whether the Lyon subsidiary lease was reclassified under IFRS 16.`,
            bridge: `Have your external auditors flagged any similar IFRS 16 timing differences?`,
            verified: true
          },
          {
            id: `isl-3`,
            title: `Executive Intro & Role Scope`,
            body: `I oversee financial planning and variance analysis across three European business units. My team translates plant-level cost data into board-ready scenarios every month.`,
            bridge: `Which reporting cadence does your leadership team rely on most?`,
            verified: false
          }
        ],
        delayedQueue: [
          { id: `dq-1`, title: `Reschedule Audit Sign-off (Variant B)`, dueDate: `2026-12-01`, status: `Due in 9d`, outcome: `Pending` },
          { id: `dq-2`, title: `Explain FX Hedging Gap to London CFO`, dueDate: `2026-12-06`, status: `Scheduled (14d)`, outcome: `Pending` }
        ],
        notes: [
          { date: `2026-11-18`, focus: `Accuracy · /h/ & Linking`, support: `3s Self-Repair`, text: `Dropped /h/ on "hedging" in spontaneous turn; self-corrected within 2.5s after silent pause cue.` },
          { date: `2026-11-11`, focus: `FSI Response Buffer`, support: `Uncued Independent`, text: `Held 140 bps variance explanation without L1 translation using "To put it briefly..." starter.` }
        ]
      },
      law: {
        name: `Julien L. · Commercial Law`,
        cefr: `B1`,
        track: `20h`,
        industry: `Law`,
        hoursDone: 4.5,
        errorCounts: { h_elision: 7, rhythm: 5, adverb: 6, makedo: 5 },
        islands: [
          {
            id: `isl-4`,
            title: `Liability Cap Position`,
            body: `Our standard master agreement caps indirect damages at twelve months of fees. In high-value software deployments, we can consider a carve-out for gross negligence, provided mutual indemnification applies.`,
            bridge: `Where does your legal team typically draw the line on consequential damages?`,
            verified: true
          },
          {
            id: `isl-5`,
            title: `GDPR Data Processing Addendum`,
            body: `As a sub-processor, we host all client records within EU data centers. Any cross-border transfer requires standard contractual clauses and written client approval.`,
            bridge: `Are your clients requesting additional residency guarantees this year?`,
            verified: false
          }
        ],
        delayedQueue: [
          { id: `dq-3`, title: `Soften Redline Rejection (Client Call)`, dueDate: `2026-11-29`, status: `Due in 7d`, outcome: `Pending` }
        ],
        notes: [
          { date: `2026-11-19`, focus: `Adverb Placement & Make/Do`, support: `Coached Model Needed`, text: `Produced "we accept easily this clause" and "do an amendment"; practiced V+O+Adv order.` }
        ]
      },
      architecture: {
        name: `Amélie B. · Architecture & Urbanism`,
        cefr: `C1`,
        track: `35h`,
        industry: `Architecture`,
        hoursDone: 15.0,
        errorCounts: { h_elision: 2, rhythm: 4, adverb: 2, makedo: 1 },
        islands: [
          {
            id: `isl-6`,
            title: `Adaptive Reuse & Thermal Envelope`,
            body: `Rather than demolishing the 1970s concrete frame, we retained the primary structure and wrapped it in a ventilated timber facade. This cut embodied carbon by roughly 40% while meeting municipal thermal codes.`,
            bridge: `How are local planning boards weighing embodied carbon against heritage rules in your region?`,
            verified: true
          },
          {
            id: `isl-7`,
            title: `Zoning Height Variance Pitch`,
            body: `The additional setback on the fifth floor preserves sightlines from the public square while unlocking the density required for mixed-income housing.`,
            bridge: `Have you faced similar daylight-envelope objections on urban infill sites?`,
            verified: true
          }
        ],
        delayedQueue: [
          { id: `dq-4`, title: `Defend Timber Structural Cost vs. Steel`, dueDate: `2026-12-04`, status: `Scheduled (12d)`, outcome: `Pending` }
        ],
        notes: [
          { date: `2026-11-20`, focus: `Complexity · Multi-Stakeholder Q&A`, support: `14-Day Delayed Pass`, text: `Handled unexpected cost-overrun objection cleanly at C1 nuance without syllable-timed flattening.` }
        ]
      }
    };

    const ERROR_TAGS = [
      {
        id: `h_elision`,
        title: `Glottal /h/ Elision & Intrusion`,
        evidence: `Capliez (2023): 37.2% FR learners omit /h/, 21.3% mix accurate + intrusive /h/.`,
        l1Trap: `"'Ave you 'eard about the h-audit hour?"`,
        target: `"Have you heard about the audit hour?" — Practice C+V linking (/maɪ jaɪz/) & high-load pairs (eat/heat, air/hair).`
      },
      {
        id: `rhythm`,
        title: `Stress vs. Syllable Timing`,
        evidence: `Capliez (2011/2016): FR equal syllable weight replaces English /ə/ reduction.`,
        l1Trap: `Pronouncing "development" or "people" with full equal vowels (/piˈpɔl/) & missing pre-fortis clipping (white/wide).`,
        target: `Anchor primary lexical stress (/ˈpiːpl̩/, de-VEL-op-ment) and shorten vowels before voiceless stops.`
      },
      {
        id: `adverb`,
        title: `Adverb Placement (V + O + Adv)`,
        evidence: `FR L1 transfer: "J'aime beaucoup le football" splits verb & object.`,
        l1Trap: `"I like very much this proposal" / "We review carefully the contract."`,
        target: `"I like this proposal very much" / "We review the contract carefully." Keep verb and direct object adjacent.`
      },
      {
        id: `makedo`,
        title: `Make / Do & Faire Calques`,
        evidence: `Laufer & Girsai (2008): Contrastive L1-L2 tasks outperform pure exposure.`,
        l1Trap: `"Do a mistake" / "Make a research" / "Take a decision" (FR faire / prendre).`,
        target: `"Make a mistake / make progress" vs. "Do research / do an audit / make a decision."`
      }
    ];

    const PHRASE_FRAMES = {
      B1: [
        `I would like to clarify [the delivery date] before we confirm [the order].`,
        `Could you repeat [the last figure] more slowly so I can note it accurately?`,
        `We had a delay with [the supplier], so we propose [two options].`
      ],
      B2: [
        `If I understand your constraint correctly, the priority is [X] rather than [Y].`,
        `Although [the initial estimate] increased, we can still meet [the deadline] provided [Z].`,
        `Would it be workable for your team if we shifted [the review] to Thursday?`
      ],
      C1: [
        `While we appreciate the rationale behind [that clause], our risk threshold precludes [uncapped liability].`,
        `To reconcile both timelines without compromising [audit integrity], I would propose [a phased sign-off].`,
        `Unless there is an overriding statutory constraint, we would prefer to defer [that commitment].`
      ]
    };

    const COMPLEXITY_SCENARIOS = {
      B1: {
        title: `Supplier Split-Delivery & Missing Spec`,
        prompt: `You promised 8 units for Friday at 10:00. Only 5 are ready at 10:00 and 3 arrive at 14:00, OR all 8 are available at the South depot 25 minutes away. The client has a strict 11:00 deadline.`,
        constraints: [`Explain quantities & times accurately`, `Propose two concrete options`, `Ask which option the client prefers without sounding abrupt`]
      },
      B2: {
        title: `Conflicting Stakeholder Priorities Under Budget Freeze`,
        prompt: `Paris HQ froze discretionary spend until Q1, yet the London client expects a scope expansion this month at no extra fee. You must decline the unbilled scope while preserving the renewal.`,
        constraints: [`Use at least two concessive structures (Although / Provided that)`, `Avoid direct L1 imperative calques`, `Offer a phased compromise`]
      },
      C1: {
        title: `Ambiguous Regulatory & Contractual Liability Escalation`,
        prompt: `An audit reveals an ambiguous third-party data transfer that may trigger a reporting notice within 72 hours. Operations wants to wait; Legal wants immediate disclosure.`,
        constraints: [`Qualify certainty levels precisely (hedging)`, `Synthesize opposing positions objectively`, `Recommend a gated action plan with accountability`]
      }
    };

    const FSI_DRILLS = {
      substitution: {
        name: `Substitution Drill`,
        goal: `Maintain fixed English syntax while swapping high-frequency lexical slots without pausing.`,
        frames: {
          B1: { frame: `We need to reschedule [SLOT A] because of [SLOT B].`, slotsA: [`the client call`, `the site visit`, `the invoice review`], slotsB: [`a timing conflict`, `missing figures`, `a supplier delay`] },
          B2: { frame: `Our team can accommodate [SLOT A], provided that [SLOT B].`, slotsA: [`the revised deadline`, `a phased rollout`, `the audit request`], slotsB: [`we receive sign-off by Friday`, `the budget remains capped`, `specs stay unchanged`] },
          C1: { frame: `Pending clarification on [SLOT A], we recommend deferring [SLOT B].`, slotsA: [`cross-border liability`, `the valuation multiple`, `zoning compliance`], slotsB: [`final execution`, `capital allocation`, `public disclosure`] }
        }
      },
      transformation: {
        name: `Transformation Drill`,
        goal: `Convert L1-influenced directness or tense traps into natural English structure.`,
        items: {
          B1: [
            { cue: `FR Tense Trap: "I live in Lyon since 5 years."`, target: `I have lived in Lyon for 5 years.` },
            { cue: `Direct Imperative: "Send me the file before noon."`, target: `Could you send me the file before noon, please?` }
          ],
          B2: [
            { cue: `Adverb Placement: "We analyzed carefully the budget."`, target: `We analyzed the budget carefully.` },
            { cue: `Modal Past Trap: "I musted verify the contract yesterday."`, target: `I had to verify the contract yesterday.` }
          ],
          C1: [
            { cue: `Unhedged Claim: "Your assumption is wrong about Q4 margins."`, target: `I wonder if we might revisit the Q4 margin assumption from another angle.` },
            { cue: `Active to Cautious Passive: "They delayed the approval."`, target: `Approval appears to have been delayed pending further review.` }
          ]
        }
      },
      expansion: {
        name: `Expansion Drill`,
        goal: `Build sustained turns by hooking a new clause onto a core statement (Shekhtman "Show Your Stuff").`,
        chains: {
          B1: [
            `1. Core: "We adjusted the project timeline."`,
            `2. + Reason: "We adjusted the project timeline because the client requested two extra reviews."`,
            `3. + Consequence: "...which means our final delivery moves to next Thursday morning."`
          ],
          B2: [
            `1. Core: "The audit highlighted a discrepancy."`,
            `2. + Scope: "The audit highlighted a discrepancy in how regional rebates were accrued."`,
            `3. + Action: "...so we are standardizing the accrual template before Q1 closes."`
          ],
          C1: [
            `1. Core: "The board deferred the acquisition."`,
            `2. + Nuance: "The board deferred the acquisition pending clarity on regulatory divestitures."`,
            `3. + Strategic Pivot: "...allowing management to prioritize organic margin recovery in the interim."`
          ]
        }
      },
      response: {
        name: `Response Drill (3.0s Buffer Bypass)`,
        goal: `Begin speaking within 3.0 seconds using an automated starter phrase to bypass the 5-step mental translation buffer.`,
        starters: [`From my perspective…`, `If I understand your concern correctly…`, `To put it briefly…`, `That depends largely on…`],
        questions: {
          B1: [`Why did the shipment arrive at the South branch instead of HQ?`, `Can your team deliver the revised slides by 4 PM today?`],
          B2: [`Why should we absorb the FX variance rather than pass it to the client?`, `How do you justify extending the timeline by two weeks?`],
          C1: [`If regulators challenge the carve-out, what is our fallback exposure?`, `How do you reconcile the carbon target with the current steel budget?`]
        }
      }
    };

    const INDUSTRY_WORKBENCH = {
      Finance: {
        sample: `Hi Mark, I send you the Q4 variance report. Actually, the margin dropped because we did a mistake in the FX forecast. You must validate the new table before Friday 17h so we close the books.`,
        traps: [
          { phrase: `I send you`, note: `Tense / Aspect: Use "I am sending" or "Please find attached" for current transmittal.` },
          { phrase: `Actually`, note: `FR False Friend ("actuellement"): Use "Currently" if meaning "at the moment", or keep "Actually" only for contrast.` },
          { phrase: `did a mistake`, note: `Make/Do Collocation (FR "faire une erreur"): Use "made a mistake" (or softer: "identified a variance").` },
          { phrase: `You must validate`, note: `Pragmatic Directness: Unhedged "must" reads abrupt in English business email.` }
        ],
        rewrites: {
          direct: `Hi Mark, I send you the Q4 variance report. Actually, the margin dropped because we did a mistake in the FX forecast. You must validate the new table before Friday 5 PM.`,
          neutral: `Hi Mark, please find attached the Q4 variance report. The margin narrowed due to an adjustment in the FX forecast. Could you please review and confirm the updated table by Friday at 5:00 PM?`,
          hedged: `Hi Mark, I am sharing the updated Q4 variance summary for your review. On closer inspection, the margin shift reflects a revised FX assumption. Would it be feasible for your team to sign off on the updated figures by Friday afternoon so we can finalize the close?`
        }
      },
      Law: {
        sample: `Dear Counsel, we refuse your modification of Clause 8. We cannot accept unlimited liability, it is impossible for our insurance. Send us a clean draft tomorrow.`,
        traps: [
          { phrase: `we refuse`, note: `Pragmatic Register: "We refuse" is overly blunt in commercial redlines; use "we are unable to accept".` },
          { phrase: `it is impossible`, note: `Comma splice & blunt modality: Use "; this falls outside our coverage threshold."` },
          { phrase: `Send us`, note: `Imperative request lacks softening; frame as a mutual next step.` }
        ],
        rewrites: {
          direct: `Dear Counsel, we refuse your modification of Clause 8. We cannot accept unlimited liability, it is impossible for our insurance. Send us a clean draft tomorrow.`,
          neutral: `Dear Counsel, thank you for your markup. We are unable to accept uncapped liability under Clause 8, as it exceeds our insurance coverage. Could you send over a revised draft tomorrow?`,
          hedged: `Dear Counsel, while we appreciate your commercial rationale on Clause 8, our risk framework prevents us from agreeing to uncapped liability. Would you be open to circulating a revised draft tomorrow reflecting a 12-month fee cap so we can keep execution on schedule?`
        }
      },
      Marketing: {
        sample: `Hello team, the campaign made very good results in France, however we had a problem with the budget. I propose we change quickly the media plan.`,
        traps: [
          { phrase: `made very good results`, note: `Make/Do Collocation: Results are "delivered" or "achieved", or the campaign "performed strongly".` },
          { phrase: `however`, note: `Initial /h/ check (Capliez, 2023): Ensure clear glottal /h/ on "however" and comma-splice fix (use semicolon).` },
          { phrase: `change quickly the media plan`, note: `FR Adverb Placement: Keep "change" + "the media plan" together -> "adjust the media plan quickly".` }
        ],
        rewrites: {
          direct: `Hello team, the campaign made very good results in France, however we had a problem with the budget. I propose we change quickly the media plan.`,
          neutral: `Hello team, the campaign delivered strong results in France; however, we ran into a budget constraint. I recommend we adjust the media plan quickly.`,
          hedged: `Hello team, while the French campaign achieved strong engagement, we have encountered a pacing constraint on media spend. It may be worth revisiting the channel allocation promptly to protect our Q4 ROI.`
        }
      },
      Architecture: {
        sample: `Dear Client, the city council refuses the roof height. We have to modify the plans since two weeks, and it will make extra costs for the structure.`,
        traps: [
          { phrase: `height`, note: `Initial /h/ check: High-frequency architectural term requiring clear /haɪt/ (distinct from "eight").` },
          { phrase: `since two weeks`, note: `FR "depuis" transfer: Use "have been modifying... for two weeks" or "over the past two weeks".` },
          { phrase: `make extra costs`, note: `Lexical collocation: Use "generate / entail additional structural costs".` }
        ],
        rewrites: {
          direct: `Dear Client, the city council refuses the roof height. We have to modify the plans since two weeks, and it will make extra costs.`,
          neutral: `Dear Client, the planning authority has rejected the proposed roof height. We have been revising the drawings for two weeks, which will entail additional structural costs.`,
          hedged: `Dear Client, following preliminary feedback from the planning board regarding the roof envelope, we have been exploring revised massing options over the past two weeks. I would like to walk you through the structural cost implications before we submit the updated dossier.`
        }
      },
      Administration: {
        sample: `Good morning, I inform you that the board meeting is reported to next Tuesday. Please confirm me your presence before 12h.`,
        traps: [
          { phrase: `reported`, note: `FR False Friend ("reporter"): "Reported" means announced/documented; use "postponed" or "rescheduled".` },
          { phrase: `confirm me`, note: `Verb argument structure (FR "me confirmer"): Use "confirm your attendance to me" or simply "confirm your attendance".` },
          { phrase: `12h`, note: `Time notation: Use "12:00 PM" or "noon" in English business correspondence.` }
        ],
        rewrites: {
          direct: `Good morning, I inform you that the board meeting is reported to next Tuesday. Please confirm me your presence before 12h.`,
          neutral: `Good morning, please note that the board meeting has been rescheduled to next Tuesday. Could you please confirm your attendance by noon?`,
          hedged: `Good morning, I am writing to let you know that we have moved next week’s board meeting to Tuesday to accommodate everyone’s schedule. When you have a moment, could you please confirm your availability by noon?`
        }
      }
    };

    // The sample profiles above were written for a session on this day. When a
    // profile is loaded, its note and check dates move by the same number of
    // days, so the samples always look recent (e.g. "Due in 9 days").
    const PRESET_DATES_ANCHOR = `2026-11-22`;

    // =========================================================================
    // MUTABLE APPLICATION STATE (Persisted via notebookAppApi or this browser)
    // =========================================================================
    let appState = {
      schemaVersion: STATE_SCHEMA_VERSION,
      perspective: `trainer`,
      cefr: `B2`,
      track: `20h`,
      presetKey: `finance`,
      cafMode: `accuracy`,
      prepSec: 60,
      novelty: 3,
      pressure: 2,
      selectedErrorTag: `h_elision`,
      errorCounts: { h_elision: 5, rhythm: 6, adverb: 4, makedo: 3 },
      fadingStage: 2,
      fsiDrill: `substitution`,
      fsiSubIndex: 0,
      fsiTransIndex: 0,
      fsiRespIndex: 0,
      fsiBufferHits: 0,
      fsiBufferTotal: 0,
      islands: [],
      hiddenIslands: {},
      industry: `Finance`,
      workplaceDraft: ``,
      pragmaticTone: `neutral`,
      hoursDone: 6.0,
      delayedQueue: [],
      notes: [],
      // Added in Phase 2
      programGoal: createEmptyProgramGoal(),
      intakeDraft: createEmptyIntakeDraft(),
      intakes: [],
      chimeOn: true,
      // Added in Phase 3
      lifeAudit: [],
      toolFocus: {},
      toolPracticed: {},
      routine: createNewRoutineWeek(),
      metronome: { bpm: 60, sound: true },
      // Added in Phase 4
      lastFeedbackImportedOn: null,
      lastPracticeImportedOn: null,
      roleplays: [], // Completed Roleplays imported from the Roleplay Practice app
      // Added in Phase 5
      recordWithCountdown: false,
      sessionMinutes: 75, // 20h track: 60- or 75-minute weekly sessions (hours counter)
      speechCheck: { enabled: false, noticeAccepted: false }
    };

    // Ephemeral runtime timers (never stored in state)
    let fluencyTimerId = null;
    let fluencySecondsLeft = 60;
    let fluencyTargetSec = 60; // B1: the Fluency recording target is the chosen countdown
    let fluencyStarting = false; // true while the microphone opens before a recorded countdown
    let waitTimerId = null;
    let waitDecisecondsLeft = 30;
    let bufferTimerId = null;
    let bufferDecisecondsLeft = 30;
    let cefrChartInstance = null;
    let errorChartInstance = null;
    let pendingPresetKey = null;
    let lastRenderedDayIso = null;

    // =========================================================================
    // HELPER UTILITIES
    // =========================================================================
    function getCssToken(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, `&amp;`)
        .replace(/</g, `&lt;`)
        .replace(/>/g, `&gt;`)
        .replace(/"/g, `&quot;`);
    }

    async function persistState() {
      if (window.notebookAppApi && typeof window.notebookAppApi.setAppState === `function`) {
        try {
          await window.notebookAppApi.setAppState(appState);
        } catch (e) {
          // Graceful fallback if host rejects transient write
        }
        return;
      }
      saveStateToBrowser();
    }

    // "New learner (blank)": a clean record for a real learner. The CEFR level,
    // track and domain already chosen in the control bar are kept.
    const BLANK_PROFILE_KEY = `blank`;
    const BLANK_PROFILE_NAME = `New learner`;

    function applyBlankLearnerData() {
      appState.presetKey = BLANK_PROFILE_KEY;
      appState.hoursDone = 0;
      appState.errorCounts = { h_elision: 0, rhythm: 0, adverb: 0, makedo: 0 };
      appState.islands = [];
      appState.hiddenIslands = {};
      appState.delayedQueue = [];
      appState.notes = [];
      appState.workplaceDraft = ``;
      appState.fsiBufferHits = 0;
      appState.fsiBufferTotal = 0;
      appState.programGoal = createEmptyProgramGoal();
      appState.intakeDraft = createEmptyIntakeDraft();
      appState.intakes = [];
      appState.lifeAudit = [];
      appState.toolFocus = {};
      appState.toolPracticed = {};
      appState.routine = createNewRoutineWeek();
      appState.lastFeedbackImportedOn = null;
      appState.lastPracticeImportedOn = null;
      appState.roleplays = []; // Q24: a new learner starts without completed roleplays
      resetIntakeRuntime();
      clearAllRecordings();
    }

    function applyPresetData(key) {
      if (key === BLANK_PROFILE_KEY) {
        applyBlankLearnerData();
        return;
      }
      const p = PRESETS[key] || PRESETS.finance;
      appState.presetKey = key;
      appState.cefr = p.cefr;
      appState.track = p.track;
      appState.industry = p.industry;
      appState.hoursDone = p.hoursDone;
      appState.errorCounts = Object.assign({}, p.errorCounts);
      appState.islands = p.islands.map(i => Object.assign({}, i));
      const shift = daysBetweenIso(PRESET_DATES_ANCHOR, todayIso()) || 0;
      appState.delayedQueue = p.delayedQueue.map(d => Object.assign({}, d, { dueDate: shiftIsoDate(d.dueDate, shift) }));
      appState.notes = p.notes.map(n => Object.assign({}, n, { date: shiftIsoDate(n.date, shift) }));
      appState.workplaceDraft = INDUSTRY_WORKBENCH[p.industry].sample;
      // The program goal and intake belong to the learner, so a new profile starts without them.
      appState.programGoal = createEmptyProgramGoal();
      appState.intakeDraft = createEmptyIntakeDraft();
      appState.intakes = [];
      resetIntakeRuntime();
    }

    // =========================================================================
    // RENDERING FUNCTIONS
    // =========================================================================
    function renderAll() {
      renderHeaderDate();
      syncTopControls();
      applyTrainerOnlyVisibility();
      renderLearnerWelcome();
      renderExchangeActions();
      renderProgramGoal();
      renderWeeklyRoutine();
      renderKpis();
      renderRoleLenses();
      renderIntakeSection();
      renderCafSection();
      renderFadingSection();
      renderFsiSection();
      renderSpeechSwitch();
      renderIslands();
      updateIslandPreview();
      renderLifeAudit();
      renderCommunicationTools();
      renderMetronome();
      renderWorkbenchSection();
      renderPacingSection();
      renderDiagnosticNotes();
      renderCharts();
      renderRoleplayResults();
      if (window.lucide && typeof window.lucide.createIcons === `function`) {
        window.lucide.createIcons();
      }
    }

    // data-trainer-only (module 00 and its link) shows in the Trainer Cockpit only;
    // data-student-only (the weekly routine) shows in the Student Portal only.
    function applyTrainerOnlyVisibility() {
      const isTrainer = appState.perspective === `trainer`;
      document.querySelectorAll(`[data-trainer-only]`).forEach(el => { el.hidden = !isTrainer; });
      document.querySelectorAll(`[data-student-only]`).forEach(el => { el.hidden = isTrainer; });
    }

    function renderHeaderDate() {
      const el = document.getElementById(`header-date-meta`);
      if (el) el.textContent = `SESSION WORKBENCH · ${formatHeaderDate(getToday())}`;
      lastRenderedDayIso = todayIso();
    }

    function syncTopControls() {
      const isTrainer = appState.perspective === `trainer`;
      const badge = document.getElementById(`role-badge`);
      if (badge) {
        badge.textContent = isTrainer ? `TRAINER COACHING COCKPIT` : `STUDENT PRACTICE PORTAL`;
        badge.classList.toggle(`is-student`, !isTrainer);
      }
      const btnT = document.getElementById(`btn-role-trainer`);
      const btnS = document.getElementById(`btn-role-student`);
      if (btnT) btnT.classList.toggle(`is-active`, isTrainer);
      if (btnS) {
        btnS.classList.toggle(`is-active`, !isTrainer);
        btnS.classList.toggle(`is-petrol`, !isTrainer);
      }

      const selCefr = document.getElementById(`select-cefr`);
      if (selCefr) selCefr.value = appState.cefr;

      const selTrack = document.getElementById(`select-track`);
      if (selTrack) selTrack.value = appState.track;

      const selPreset = document.getElementById(`select-preset`);
      if (selPreset) selPreset.value = pendingPresetKey || appState.presetKey;
      const presetConfirm = document.getElementById(`preset-confirm`);
      if (presetConfirm) presetConfirm.hidden = !pendingPresetKey;
      const presetConfirmText = document.getElementById(`preset-confirm-text`);
      if (presetConfirmText) {
        presetConfirmText.textContent = pendingPresetKey === BLANK_PROFILE_KEY
          ? `Starting a new learner clears the current program goal, intake, notes, islands, delayed checks, Life Audit, 7 Tools marks, weekly routine, recordings and completed roleplays in this file.`
          : `Loading this profile replaces the current program goal, intake, notes, islands and delayed checks with its sample data.`;
      }

      const selInd = document.getElementById(`select-industry`);
      if (selInd) selInd.value = appState.industry;

      const draftEl = document.getElementById(`input-workplace-text`);
      if (draftEl && draftEl.value !== appState.workplaceDraft) {
        draftEl.value = appState.workplaceDraft;
      }
    }

    function renderRoleLenses() {
      const isTrainer = appState.perspective === `trainer`;
      const lenses = {
        'role-lens-caf': isTrainer
          ? `<strong>Trainer Cockpit View:</strong> Dial friction live during the 1:1 session. Use Accuracy Mode to log French-L1 interference tags without interrupting communicative flow.`
          : `<strong>Student Portal View:</strong> Practice your current target between sessions. Use Fluency timers for unscripted output or Accuracy frames for focused self-checks.`,
        'role-lens-fading': isTrainer
          ? `<strong>Trainer Cockpit View:</strong> Enforce Stage 2 uncued independence (hide phrase banks) and hold a full 3.0s pause before prompting in Stage 3. Never complete the learner's sentence.`
          : `<strong>Student Portal View:</strong> Complete the changed task using only the factual brief, use the 3.0s pause timer to self-repair before viewing hints, and check your 14-day review queue.`,
        'role-lens-fsi': isTrainer
          ? `<strong>Trainer Cockpit View:</strong> Run rapid-fire pattern drills to bypass L1 translation, verify student-drafted Islands for natural collocations, and test Baiting transitions.`
          : `<strong>Student Portal View:</strong> Beat the 3.0-second starter timer to break the mental translation habit, and use "Practice Recall" to rehearse your Language Islands from memory.`,
        'role-lens-workbench': isTrainer
          ? `<strong>Trainer Cockpit View:</strong> Audit the learner’s authentic workplace text for French-L1 traps (make/do, depuis, false friends) and calibrate pragmatic hedging.`
          : `<strong>Student Portal View:</strong> Paste your upcoming real email or meeting talking points to inspect L1 traps and test three levels of English professional softening.`
      };
      Object.keys(lenses).forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = lenses[id];
        el.classList.toggle(`is-trainer`, isTrainer);
      });
    }

    function renderKpis() {
      const totalHours = appState.track === `35h` ? 35 : 20;
      const trackTitle = appState.track === `35h` ? `35h Intensive` : `20h Standard`;
      const trackDetail = appState.track === `35h`
        ? `${appState.hoursDone.toFixed(1)}h / ${totalHours}h · 3+h/wk · 45m cognitive blocks`
        : appState.sessionMinutes === 60
          ? `${appState.hoursDone.toFixed(1)}h / ${totalHours}h · 1h/wk · 60m weekly`
          : `${appState.hoursDone.toFixed(1)}h / ${totalHours}h · 1–1.5h/wk · 75m weekly`;

      const tv = document.getElementById(`kpi-track-val`);
      const ts = document.getElementById(`kpi-track-sub`);
      if (tv) tv.textContent = trackTitle;
      if (ts) ts.textContent = trackDetail;

      const modeLabels = { fluency: `Fluency Mode`, accuracy: `Accuracy Mode`, complexity: `Complexity Mode` };
      const cv = document.getElementById(`kpi-caf-val`);
      const cs = document.getElementById(`kpi-caf-sub`);
      if (cv) cv.textContent = modeLabels[appState.cafMode] || `Accuracy Mode`;
      if (cs) cs.textContent = `${appState.prepSec}s prep · Novelty ${appState.novelty}/5 · Pressure ${appState.pressure}/5`;

      const stageTitles = { 1: `Stage 1 · Coached`, 2: `Stage 2 · Independent`, 3: `Stage 3 · 3s Prompt`, 4: `Stage 4 · 14d Check` };
      const pendingCount = appState.delayedQueue.filter(q => q.outcome === `Pending`).length;
      const fv = document.getElementById(`kpi-fading-val`);
      const fs = document.getElementById(`kpi-fading-sub`);
      if (fv) fv.textContent = stageTitles[appState.fadingStage];
      if (fs) fs.textContent = `${pendingCount} task${pendingCount === 1 ? `` : `s`} awaiting 14-day delayed check`;

      const verifiedCount = appState.islands.filter(i => i.verified).length;
      const hitText = appState.fsiBufferTotal > 0
        ? `${appState.fsiBufferHits}/${appState.fsiBufferTotal} < 3.0s hits`
        : `Target starter latency < 3.0s`;
      const iv = document.getElementById(`kpi-islands-val`);
      const is = document.getElementById(`kpi-islands-sub`);
      if (iv) iv.textContent = `${appState.islands.length} Islands (${verifiedCount} verified)`;
      if (is) is.textContent = hitText;
    }

    function renderCafSection() {
      [`fluency`, `accuracy`, `complexity`].forEach(m => {
        const b = document.getElementById(`btn-caf-${m}`);
        if (b) b.classList.toggle(`is-active`, appState.cafMode === m);
      });

      const sPrep = document.getElementById(`slider-prep`);
      const vPrep = document.getElementById(`val-prep`);
      if (sPrep) sPrep.value = appState.prepSec;
      if (vPrep) vPrep.textContent = `${appState.prepSec}s`;

      const sNov = document.getElementById(`slider-novelty`);
      const vNov = document.getElementById(`val-novelty`);
      if (sNov) sNov.value = appState.novelty;
      if (vNov) vNov.textContent = `${appState.novelty} / 5`;

      const sPre = document.getElementById(`slider-pressure`);
      const vPre = document.getElementById(`val-pressure`);
      if (sPre) sPre.value = appState.pressure;
      if (vPre) vPre.textContent = `${appState.pressure} / 5`;

      // Compute Skehan cognitive trade-off scores
      let f = 50 + (appState.prepSec >= 60 ? 12 : -8) - (appState.novelty * 6) + (appState.cafMode === `fluency` ? 28 : 0);
      let a = 52 + (appState.prepSec >= 45 ? 10 : -10) - (appState.pressure * 7) + (appState.cafMode === `accuracy` ? 30 : 0);
      let c = 35 + (appState.novelty * 9) + (appState.pressure * 4) + (appState.cafMode === `complexity` ? 25 : 0);
      f = Math.max(15, Math.min(95, f));
      a = Math.max(15, Math.min(95, a));
      c = Math.max(15, Math.min(95, c));

      const bf = document.getElementById(`bar-fluency`);
      const ba = document.getElementById(`bar-accuracy`);
      const bc = document.getElementById(`bar-complexity`);
      if (bf) bf.style.width = `${f}%`;
      if (ba) ba.style.width = `${a}%`;
      if (bc) bc.style.width = `${c}%`;

      const pf = document.getElementById(`pct-fluency`);
      const pa = document.getElementById(`pct-accuracy`);
      const pc = document.getElementById(`pct-complexity`);
      if (pf) pf.textContent = `${f}%`;
      if (pa) pa.textContent = `${a}%`;
      if (pc) pc.textContent = `${c}%`;

      const noteEl = document.getElementById(`caf-tradeoff-note`);
      if (noteEl) {
        if (appState.novelty >= 4 && appState.pressure >= 4 && appState.prepSec < 30) {
          noteEl.innerHTML = `<strong style="color:var(--error);">High Cognitive Overload Risk:</strong> High novelty + time pressure with under 30s prep compresses accuracy and induces L1 transfer errors.`;
        } else if (appState.cafMode === `fluency`) {
          noteEl.textContent = `Fluency prioritized: suppress overt form correction mid-turn; let procedural chunks run.`;
        } else if (appState.cafMode === `accuracy`) {
          noteEl.textContent = `Accuracy prioritized: pair 45–60s planning with explicit French-L1 contrastive attention.`;
        } else {
          noteEl.textContent = `Complexity prioritized: unfamiliar constraints push syntactic subordination and lexical precision.`;
        }
      }

      const panel = document.getElementById(`caf-workspace-panel`);
      if (!panel) return;

      if (appState.cafMode === `fluency`) {
        panel.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
            <h3 style="margin:0;">Fluency Mode · Continuous Output Countdown</h3>
            <span class="tag tag-petrol">CEFR ${appState.cefr} · Automaticity</span>
          </div>
          <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">
            Speak continuously on your selected work topic without stopping to self-edit grammar. Hesitations over 2 seconds count as a turn-loss trigger (Shekhtman “Do Not Stop” drill).
          </p>
          <div class="timer-box">
            <div>
              <span class="field-label">Remaining Output Window</span>
              <div class="timer-digits" id="fluency-timer-display">${formatSeconds(fluencySecondsLeft)}</div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary btn-sm" onclick="setFluencyPreset(45)">45s</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="setFluencyPreset(60)">60s</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="setFluencyPreset(90)">90s</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="toggleFluencyTimer()" id="btn-fluency-toggle">${fluencyTimerId ? `Pause` : `Start Timer`}</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="resetFluencyTimer()">Reset</button>
            </div>
          </div>
          ${recorderBlockHtml(`fluency`, { targetSec: fluencyTargetSec, fileStem: `fluency`, countdownOption: true })}
          <div class="aside-box" style="margin-top:var(--space-md);">
            <h3>${appState.perspective === `trainer` ? `Trainer Observation Cue` : `Student Self-Check`}</h3>
            <p style="font-size:0.875rem; margin:0;">
              ${appState.perspective === `trainer`
                ? `Hold all corrective feedback until the countdown finishes. Note only high-impact intelligibility breakdowns rather than minor morphological slips.`
                : `Keep moving using simplified wording ("Simplify, Simplify") rather than pausing to translate an exact French term.`}
            </p>
          </div>
        `;
      } else if (appState.cafMode === `accuracy`) {
        const frames = PHRASE_FRAMES[appState.cefr] || PHRASE_FRAMES.B2;
        const selectedErr = ERROR_TAGS.find(e => e.id === appState.selectedErrorTag) || ERROR_TAGS[0];
        panel.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
            <h3 style="margin:0;">Accuracy Mode · Visual Phrase Frames &amp; French-L1 Tagger</h3>
            <span class="tag tag-positive">CEFR ${appState.cefr} · Contrastive SLA</span>
          </div>
          <div style="margin-top:var(--space-sm); display:flex; flex-direction:column; gap:var(--space-xs);">
            <span class="field-label">Visual Phrase Frames (Scaffold for ${appState.cefr})</span>
            ${frames.map(fr => `<div style="background:var(--surface-container); padding:var(--space-xs) var(--space-sm); border-radius:var(--rounded); font-size:0.875rem;">${escapeHtml(fr)}</div>`).join(``)}
          </div>

          <div style="margin-top:var(--space-md);">
            <span class="field-label" style="margin-bottom:var(--space-xs);">French-L1 Contrastive Error Tagger (Click to Inspect &amp; Log)</span>
            <div class="tagger-grid">
              ${ERROR_TAGS.map(err => `
                <button type="button" class="tagger-btn ${err.id === appState.selectedErrorTag ? `is-selected` : ``}" onclick="selectErrorTag('${err.id}')">
                  <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                    <strong style="font-size:0.8125rem;">${escapeHtml(err.title)}</strong>
                    <span class="mono-readout" style="min-width:auto;">${appState.errorCounts[err.id] || 0}</span>
                  </div>
                </button>
              `).join(``)}
            </div>
          </div>

          <div class="aside-box" style="margin-top:var(--space-md);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
              <h3 style="margin:0;">${escapeHtml(selectedErr.title)}</h3>
              <button type="button" class="btn btn-primary btn-sm" onclick="logErrorOccurrence('${selectedErr.id}')">
                + Log Occurrence
              </button>
            </div>
            <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:var(--space-xs) 0;">${escapeHtml(selectedErr.evidence)}</p>
            <div style="font-size:0.875rem; margin-top:var(--space-xs);">
              <div><span class="hl-trap">FR-L1 Interference:</span> ${escapeHtml(selectedErr.l1Trap)}</div>
              <div style="margin-top:var(--space-xs);"><span class="hl-hedge">Target Contrast:</span> ${escapeHtml(selectedErr.target)}</div>
            </div>
          </div>
        `;
      } else {
        const scen = COMPLEXITY_SCENARIOS[appState.cefr] || COMPLEXITY_SCENARIOS.B2;
        panel.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
            <h3 style="margin:0;">Complexity Mode · Ambiguous Negotiation Scenario</h3>
            <span class="tag">CEFR ${appState.cefr} · ${escapeHtml(appState.industry)}</span>
          </div>
          <div style="background:var(--surface-container); padding:var(--space-md); border-radius:var(--rounded-lg); margin-top:var(--space-sm);">
            <div class="field-label">Scenario Brief</div>
            <strong style="display:block; margin:var(--space-xs) 0;">${escapeHtml(scen.title)}</strong>
            <p style="margin:0; font-size:0.9375rem;">${escapeHtml(scen.prompt)}</p>
          </div>
          <div style="margin-top:var(--space-md);">
            <span class="field-label">Task Constraints (Push Syntactic Subordination)</span>
            <ul style="margin:var(--space-xs) 0 0 0; padding-left:1.25rem; font-size:0.875rem;">
              ${scen.constraints.map(c => `<li style="margin-bottom:4px;">${escapeHtml(c)}</li>`).join(``)}
            </ul>
          </div>
          <div class="inline-notice is-warning" style="margin-top:var(--space-md);">
            <span>Allow 60–90s pre-task planning before speaking so lexical retrieval does not collapse under reasoning load.</span>
          </div>
        `;
      }
    }

    function formatSeconds(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, `0`)}:${String(s).padStart(2, `0`)}`;
    }

    function renderFadingSection() {
      for (let i = 1; i <= 4; i++) {
        const node = document.getElementById(`stage-btn-${i}`);
        if (!node) continue;
        node.classList.toggle(`is-current`, appState.fadingStage === i);
        node.classList.toggle(`is-done`, i < appState.fadingStage);
      }

      const detail = document.getElementById(`fading-stage-detail`);
      if (detail) {
        if (appState.fadingStage === 1) {
          detail.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
              <h3 style="margin:0;">Stage 01 · Coached Practice (Scaffolded Attempt)</h3>
              <span class="tag tag-petrol">Support Visible</span>
            </div>
            <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">
              Diagnose the baseline response first, then model <em>only</em> the missing element. Keep a factual brief card visible.
            </p>
            <div class="aside-box">
              <h3>Active Scaffold Card (Task Variant A)</h3>
              <p style="font-size:0.875rem; margin:var(--space-xs) 0;">
                <strong>Brief:</strong> 8 units requested for Nov 28 at 10:00. Five ready at 10:00, three at 10:30; or all 8 available at South branch at 10:00.
              </p>
              <p style="font-size:0.875rem; margin:0; color:var(--secondary);">
                <strong>Visible Frame:</strong> "We have five ready at 10:00 and three at 10:30, or all eight at the South branch. Which option would work best for you?"
              </p>
            </div>
            <div class="btn-row" style="margin-top:var(--space-md);">
              <button type="button" class="btn btn-primary btn-sm" onclick="selectFadingStage(2)">Fade Phrase Frame &rarr; Stage 2</button>
            </div>
          `;
        } else if (appState.fadingStage === 2) {
          detail.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
              <h3 style="margin:0;">Stage 02 · Independent Execution (Changed Task)</h3>
              <span class="tag tag-error">Phrase Bank Removed</span>
            </div>
            <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">
              Give a <strong>parallel changed brief</strong> with 60s silent planning—no phrase banks, no peer/trainer rescue, no AI editing. Record this uncued attempt separately from Stage 1.
            </p>
            <div class="aside-box">
              <h3>Changed Factual Card (Task Variant B — Uncued)</h3>
              <p style="font-size:0.875rem; margin:var(--space-xs) 0;">
                <strong>New Constraint:</strong> Client needs all 8 units together by 10:15 and cannot reach the South branch. Deliver a clear explanation and alternative solution using facts only.
              </p>
              <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:0;">
                ${appState.perspective === `trainer` ? `Trainer Rule: Do not finish sentences or silently repair times/quantities. Log whether listener recovered all facts.` : `Student Rule: Plan your facts for 60s, then record or deliver your complete answer in one take.`}
              </p>
            </div>
            ${recorderBlockHtml(`changed-task`, { targetSec: RECORDING_TARGETS.changedTask, fileStem: `changed-task` })}
            <div class="btn-row" style="margin-top:var(--space-md);">
              <button type="button" class="btn btn-primary btn-sm" onclick="selectFadingStage(3)">Evaluate &amp; Prompt &rarr; Stage 3</button>
            </div>
          `;
        } else if (appState.fadingStage === 3) {
          detail.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
              <h3 style="margin:0;">Stage 03 · Prompt-Before-Tell (3.0s Self-Correction Cue)</h3>
              <span class="tag">Lyster &amp; Saito (2010) · Xu &amp; Zeng (2023)</span>
            </div>
            <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">
              When a consequential error occurs, pause silently for <strong>3.0 seconds</strong> to allow self-repair before offering a metalinguistic prompt. Remember: immediate repair is uptake, not yet delayed learning.
            </p>
            <div class="timer-box">
              <div>
                <span class="field-label">3-Second Wait-Time Cue</span>
                <div class="timer-digits" id="wait-timer-display">${(waitDecisecondsLeft / 10).toFixed(1)}s</div>
              </div>
              <div class="btn-row">
                <button type="button" class="btn btn-gold btn-sm" onclick="startWaitCue()">Start 3.0s Pause Cue</button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="resetWaitCue()">Reset</button>
              </div>
            </div>
            <div id="wait-cue-status" class="aside-box" style="margin-top:var(--space-md);">
              <h3>Tiered Feedback Escalation</h3>
              <ol style="margin:var(--space-xs) 0 0 0; padding-left:1.25rem; font-size:0.875rem;">
                <li><strong>0.0–3.0s:</strong> Silent expectant pause (allow uncued self-correction).</li>
                <li><strong>Tier 1 Prompt:</strong> Signal category only (e.g., "Check the verb collocation with mistake" or "Check initial /h/").</li>
                <li><strong>Tier 2 Model:</strong> Supply brief target contrast, then immediately require a new uncued sentence.</li>
              </ol>
            </div>
            ${appState.perspective === `trainer` ? renderPromptCueBlock() : ``}
            <div class="btn-row" style="margin-top:var(--space-md);">
              <button type="button" class="btn btn-primary btn-sm" onclick="selectFadingStage(4)">Schedule 14-Day Check &rarr; Stage 4</button>
            </div>
          `;
        } else {
          detail.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-sm);">
              <h3 style="margin:0;">Stage 04 · 14-Day Delayed Check Scheduler</h3>
              <span class="tag tag-positive">Kim &amp; Webb (2022) · Retention Gate</span>
            </div>
            <p style="font-size:0.875rem; color:var(--on-surface-variant); margin:var(--space-xs) 0 var(--space-md) 0;">
              Schedule a parallel uncued task 7–14 days after initial practice—executed <em>before</em> any lesson reminder—to verify durable retrieval.
            </p>
            <div style="display:grid; grid-template-columns:minmax(0,2fr) minmax(0,1fr) auto; gap:var(--space-sm); align-items:end;">
              <div class="control-group">
                <label class="field-label" for="input-dq-title">New Delayed Check Task</label>
                <input type="text" id="input-dq-title" class="field-input" placeholder="e.g., Clarify Q1 invoice variance (unfamiliar listener)">
              </div>
              <div class="control-group">
                <label class="field-label" for="select-dq-days">Delay Window</label>
                <select id="select-dq-days" class="field-select">
                  <option value="7">7 Days (${formatMonthDay(addDays(getToday(), 7))})</option>
                  <option value="14" selected>14 Days (${formatMonthDay(addDays(getToday(), 14))})</option>
                </select>
              </div>
              <button type="button" class="btn btn-primary" onclick="scheduleDelayedCheck()">Schedule</button>
            </div>
            <div id="dq-form-msg" style="margin-top:var(--space-xs); font-size:0.8125rem; color:var(--positive);"></div>
          `;
        }
      }

      // Render Delayed Queue Table
      const tbody = document.getElementById(`delayed-queue-body`);
      const badge = document.getElementById(`delayed-count-badge`);
      if (badge) {
        const pending = appState.delayedQueue.filter(q => q.outcome === `Pending`).length;
        badge.textContent = `${pending} Pending`;
      }
      if (tbody) {
        if (appState.delayedQueue.length === 0) {
          tbody.innerHTML = `<tr><td colspan="4" style="color:var(--on-surface-variant);">No delayed checks scheduled yet. Use Stage 4 or the Workplace Workbench to queue a 14-day retention check.</td></tr>`;
        } else {
          tbody.innerHTML = appState.delayedQueue.map(item => `
            <tr>
              <td><strong>${escapeHtml(item.title)}</strong></td>
              <td style="font-family:var(--font-label); font-size:0.8125rem;">${escapeHtml(item.dueDate)}</td>
              <td>
                <span class="tag ${item.outcome === `Retained` ? `tag-positive` : item.outcome === `Re-teach` ? `tag-error` : `tag-neutral`}">
                  ${escapeHtml(item.outcome === `Pending` ? (formatDueStatus(item.dueDate) || item.status) : item.outcome)}
                </span>
              </td>
              <td>
                <div class="btn-row">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="markDelayedOutcome('${item.id}', 'Retained')">Pass</button>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="markDelayedOutcome('${item.id}', 'Re-teach')">Re-teach</button>
                </div>
              </td>
            </tr>
          `).join(``);
        }
      }
    }

    function renderFsiSection() {
      const mapIds = {
        substitution: `btn-drill-sub`,
        transformation: `btn-drill-trans`,
        expansion: `btn-drill-exp`,
        response: `btn-drill-resp`
      };
      Object.keys(mapIds).forEach(k => {
        const el = document.getElementById(mapIds[k]);
        if (el) el.classList.toggle(`is-active`, appState.fsiDrill === k);
      });

      const stage = document.getElementById(`fsi-drill-stage`);
      if (!stage) return;

      if (appState.fsiDrill === `substitution`) {
        const d = FSI_DRILLS.substitution.frames[appState.cefr] || FSI_DRILLS.substitution.frames.B2;
        const idx = appState.fsiSubIndex % d.slotsA.length;
        stage.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xs);">
            <strong>${FSI_DRILLS.substitution.name} (${appState.cefr})</strong>
            <span class="tag tag-petrol">Slot ${idx + 1} / ${d.slotsA.length}</span>
          </div>
          <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:0 0 var(--space-sm) 0;">${FSI_DRILLS.substitution.goal}</p>
          <div class="aside-box">
            <div class="field-label">Fixed Syntactic Frame</div>
            <p style="font-size:1rem; font-weight:600; margin:var(--space-xs) 0;">${escapeHtml(d.frame)}</p>
            <div style="display:flex; flex-wrap:wrap; gap:var(--space-sm); margin-top:var(--space-sm);">
              <span class="tag">SLOT A: ${escapeHtml(d.slotsA[idx])}</span>
              <span class="tag tag-positive">SLOT B: ${escapeHtml(d.slotsB[(idx + 1) % d.slotsB.length])}</span>
            </div>
          </div>
          ${speechCheckHtml(`drill:substitution:${appState.cefr}:${idx}`, substitutionSentence(d, idx))}
          <div class="btn-row" style="margin-top:var(--space-md);">
            <button type="button" class="btn btn-primary btn-sm" onclick="cycleFsiItem('sub')">Next Slot Pair &rarr;</button>
          </div>
        `;
      } else if (appState.fsiDrill === `transformation`) {
        const items = FSI_DRILLS.transformation.items[appState.cefr] || FSI_DRILLS.transformation.items.B2;
        const idx = appState.fsiTransIndex % items.length;
        const item = items[idx];
        stage.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xs);">
            <strong>${FSI_DRILLS.transformation.name} (${appState.cefr})</strong>
            <span class="tag tag-petrol">Prompt ${idx + 1} / ${items.length}</span>
          </div>
          <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:0 0 var(--space-sm) 0;">${FSI_DRILLS.transformation.goal}</p>
          <div class="aside-box">
            <div class="field-label">Input Cue</div>
            <p style="font-size:0.9375rem; font-weight:600; margin:var(--space-xs) 0;">${escapeHtml(item.cue)}</p>
            <details style="margin-top:var(--space-sm);">
              <summary style="cursor:pointer; font-size:0.8125rem; font-weight:600; color:var(--secondary);">Reveal Target Transformation</summary>
              <p style="margin:var(--space-xs) 0 0 0; font-weight:600; color:var(--positive);">${escapeHtml(item.target)}</p>
            </details>
          </div>
          ${speechCheckHtml(`drill:transformation:${appState.cefr}:${idx}`, item.target)}
          <div class="btn-row" style="margin-top:var(--space-md);">
            <button type="button" class="btn btn-primary btn-sm" onclick="cycleFsiItem('trans')">Next Cue &rarr;</button>
          </div>
        `;
      } else if (appState.fsiDrill === `expansion`) {
        const chain = FSI_DRILLS.expansion.chains[appState.cefr] || FSI_DRILLS.expansion.chains.B2;
        stage.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xs);">
            <strong>${FSI_DRILLS.expansion.name} (${appState.cefr})</strong>
            <span class="tag tag-petrol">3-Step Build</span>
          </div>
          <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:0 0 var(--space-sm) 0;">${FSI_DRILLS.expansion.goal}</p>
          <div style="display:flex; flex-direction:column; gap:var(--space-xs);">
            ${chain.map(step => `<div style="background:var(--surface-container); padding:var(--space-sm); border-radius:var(--rounded); font-size:0.875rem;">${escapeHtml(step)}</div>`).join(``)}
          </div>
        `;
      } else {
        const qs = FSI_DRILLS.response.questions[appState.cefr] || FSI_DRILLS.response.questions.B2;
        const idx = appState.fsiRespIndex % qs.length;
        stage.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xs);">
            <strong>${FSI_DRILLS.response.name}</strong>
            <span class="tag">Latency Hits: ${appState.fsiBufferHits} / ${appState.fsiBufferTotal}</span>
          </div>
          <p style="font-size:0.8125rem; color:var(--on-surface-variant); margin:0 0 var(--space-sm) 0;">${FSI_DRILLS.response.goal}</p>
          <div class="aside-box">
            <div class="field-label">Interlocutor Prompt</div>
            <p style="font-size:1rem; font-weight:600; margin:var(--space-xs) 0;">“${escapeHtml(qs[idx])}”</p>
            <div style="display:flex; flex-wrap:wrap; gap:var(--space-xs); margin-top:var(--space-sm);">
              ${FSI_DRILLS.response.starters.map(s => `<span class="tag tag-petrol">${escapeHtml(s)}</span>`).join(``)}
            </div>
          </div>
          <div class="timer-box" style="margin-top:var(--space-md);">
            <div>
              <span class="field-label">Starter Launch Window</span>
              <div class="timer-digits" id="buffer-timer-display">${(bufferDecisecondsLeft / 10).toFixed(1)}s</div>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-gold btn-sm" onclick="startBufferTimer()">Trigger 3.0s Buffer</button>
              <button type="button" class="btn btn-petrol btn-sm" onclick="recordBufferAttempt(true)">Started &lt; 3s</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="recordBufferAttempt(false)">Stalled &gt; 3s</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="cycleFsiItem('resp')">Next Q</button>
            </div>
          </div>
        `;
      }
    }

    function renderIslands() {
      const container = document.getElementById(`island-list`);
      const countTag = document.getElementById(`island-count-tag`);
      if (countTag) countTag.textContent = `${appState.islands.length} Islands`;
      if (!container) return;

      if (appState.islands.length === 0) {
        container.innerHTML = `<div class="inline-notice">No Language Islands saved yet. Use the form below to create a 3–5 sentence modular passage with an interlocutor bridge.</div>`;
        return;
      }

      container.innerHTML = appState.islands.map(isl => {
        const isHidden = !!appState.hiddenIslands[isl.id];
        return `
          <div class="island-card">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-xs);">
              <strong>${escapeHtml(isl.title)}</strong>
              <div class="btn-row">
                <span class="tag ${isl.verified ? `tag-positive` : `tag-neutral`}">${isl.verified ? `Verified Reflex` : `Draft`}</span>
                <button type="button" class="btn btn-secondary btn-sm" onclick="toggleIslandHide('${isl.id}')">
                  ${isHidden ? `Reveal` : `Practice Recall`}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" onclick="toggleIslandVerify('${isl.id}')">
                  ${isl.verified ? `Unverify` : `Verify`}
                </button>
              </div>
            </div>
            <p style="margin:0; font-size:0.875rem;" class="${isHidden ? `island-text-hidden` : ``}">${escapeHtml(isl.body)}</p>
            <div style="font-size:0.8125rem; color:var(--secondary); background:var(--tint-petrol); padding:var(--space-xs) var(--space-sm); border-radius:var(--rounded);">
              <strong>Interlocutor Bridge (Bait):</strong> “${escapeHtml(isl.bridge)}”
            </div>
            ${recorderBlockHtml(`island:${isl.id}`, { targetSec: RECORDING_TARGETS.island, fileStem: islandFileStem(isl) })}
            ${speechCheckHtml(`island:${isl.id}`, isl.body)}
          </div>
        `;
      }).join(``);
    }

    function renderWorkbenchSection() {
      [`direct`, `neutral`, `hedged`].forEach(t => {
        const b = document.getElementById(`btn-prag-${t}`);
        if (b) b.classList.toggle(`is-active`, appState.pragmaticTone === t);
      });

      const out = document.getElementById(`workbench-analysis-output`);
      if (!out) return;

      const domain = INDUSTRY_WORKBENCH[appState.industry] || INDUSTRY_WORKBENCH.Finance;
      const draftLower = (appState.workplaceDraft || ``).toLowerCase();

      // Dynamic keyword check on learner-supplied draft
      const dynamicWarnings = [];
      if (/\b(do|did)\s+a?\s*mistake|\bmake\s+a?\s*research/i.test(draftLower)) {
        dynamicWarnings.push(`Detected FR-L1 make/do calque ("do a mistake" / "make research").`);
      }
      if (/\bsince\s+\d+\s+(day|week|month|year)/i.test(draftLower)) {
        dynamicWarnings.push(`Detected FR "depuis" time transfer ("since two weeks") — use "for" + present perfect.`);
      }
      if (/\b(report|reported)\b/i.test(draftLower)) {
        dynamicWarnings.push(`Check false friend "reported" vs. "postponed / rescheduled" (FR reporter).`);
      }
      if (/\byou must\b|\bwe refuse\b|\bsend me\b|\bconfirm me\b/i.test(draftLower)) {
        dynamicWarnings.push(`Unhedged modal/imperative detected — soften with "Could you..." or "Would it be feasible..." for English register.`);
      }

      const rewriteText = domain.rewrites[appState.pragmaticTone] || domain.rewrites.neutral;

      out.innerHTML = `
        <div class="aside-box">
          <h3>${escapeHtml(appState.industry)} Calibration (${appState.pragmaticTone.toUpperCase()})</h3>
          <p style="margin:var(--space-xs) 0 0 0; font-size:0.9375rem;">${escapeHtml(rewriteText)}</p>
        </div>

        ${dynamicWarnings.length > 0 ? `
          <div class="inline-notice is-warning" style="flex-direction:column; align-items:flex-start;">
            <strong>Live Draft Contrastive Scan:</strong>
            <ul style="margin:0; padding-left:1.25rem;">
              ${dynamicWarnings.map(w => `<li>${escapeHtml(w)}</li>`).join(``)}
            </ul>
          </div>
        ` : `
          <div class="inline-notice is-positive">
            <span>No overt calque keywords flagged in your custom draft; inspect tone and /h/ targets below.</span>
          </div>
        `}

        <div>
          <span class="field-label" style="margin-bottom:var(--space-xs);">Domain Contrastive Checklist</span>
          <div style="display:flex; flex-direction:column; gap:var(--space-xs);">
            ${domain.traps.map(tr => `
              <div style="border:var(--card-border); padding:var(--space-xs) var(--space-sm); border-radius:var(--rounded); font-size:0.8125rem;">
                <span class="hl-trap">${escapeHtml(tr.phrase)}</span> — ${escapeHtml(tr.note)}
              </div>
            `).join(``)}
          </div>
        </div>
      `;
    }

    function renderPacingSection() {
      // Session Length applies to the 20h track only (the 35h track logs 45-minute blocks).
      const lengthGroup = document.getElementById(`session-length-group`);
      if (lengthGroup) lengthGroup.hidden = appState.track === `35h`;
      const lengthSelect = document.getElementById(`select-session-length`);
      if (lengthSelect) lengthSelect.value = String(appState.sessionMinutes);
      const tag = document.getElementById(`pacing-track-tag`);
      const title = document.getElementById(`pacing-blueprint-title`);
      const strip = document.getElementById(`pacing-block-strip`);
      if (!strip) return;

      if (appState.track === `35h`) {
        if (tag) tag.textContent = `35h Intensive · 3+h/wk · 45m Cognitive Blocks`;
        if (title) title.textContent = `35-Hour Intensive Blueprint (45-Minute Cognitive Block Sequence)`;
        const blocks = [
          { min: `00–08m`, label: `Uncued Retrieval`, desc: `Changed prompt recall before re-teaching (Syn-02)` },
          { min: `08–18m`, label: `Contrastive Input`, desc: `Targeted FR-L1 /h/, timing, or pragmatics` },
          { min: `18–30m`, label: `FSI / Island Drill`, desc: `3.0s buffer bypass & substitution cycles` },
          { min: `30–40m`, label: `Changed Task (Stage 2)`, desc: `Fresh factual card, phrase bank removed`, focus: true },
          { min: `40–45m`, label: `10m Reset & Log`, desc: `Log independence & queue 14-day check` }
        ];
        strip.innerHTML = blocks.map(b => `
          <div class="block-cell ${b.focus ? `is-focus` : ``}">
            <span class="field-label">${b.min}</span>
            <strong style="font-size:0.875rem;">${b.label}</strong>
            <span style="font-size:0.75rem; color:var(--on-surface-variant);">${b.desc}</span>
          </div>
        `).join(``);
      } else {
        if (tag) tag.textContent = `20h Standard · 1–1.5h/wk · Weekly Distributed`;
        if (title) title.textContent = `20-Hour Standard Blueprint (75-Minute Weekly Sequence)`;
        const blocks = [
          { min: `00–10m`, label: `7–14d Delayed Check`, desc: `Test prior target on a new scenario first`, focus: true },
          { min: `10–25m`, label: `70/30 Workplace Input`, desc: `Analyze authentic client email/brief` },
          { min: `25–45m`, label: `CAF Scaffolded Practice`, desc: `Coached frame + FSI island expansion` },
          { min: `45–65m`, label: `Independent Execution`, desc: `Uncued variant + 3s prompt-before-tell` },
          { min: `65–75m`, label: `Diagnostic & Spacing`, desc: `Agree one feasible between-session drill` }
        ];
        strip.innerHTML = blocks.map(b => `
          <div class="block-cell ${b.focus ? `is-focus` : ``}">
            <span class="field-label">${b.min}</span>
            <strong style="font-size:0.875rem;">${b.label}</strong>
            <span style="font-size:0.75rem; color:var(--on-surface-variant);">${b.desc}</span>
          </div>
        `).join(``);
      }
    }

    function renderDiagnosticNotes() {
      const tbody = document.getElementById(`diagnostic-notes-body`);
      const heading = document.getElementById(`notes-panel-heading`);
      if (heading) {
        heading.textContent = appState.perspective === `trainer`
          ? `Trainer Diagnostic Notes & Independence Log`
          : `Session Feedback & Self-Evaluation Log`;
      }
      if (!tbody) return;
      if (appState.notes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="color:var(--on-surface-variant);">No diagnostic entries recorded yet.</td></tr>`;
        return;
      }
      tbody.innerHTML = appState.notes.map(n => `
        <tr>
          <td style="font-family:var(--font-label); font-size:0.8125rem; white-space:nowrap;">${escapeHtml(n.date)}</td>
          <td>
            <div style="font-weight:600; font-size:0.8125rem;">${escapeHtml(n.focus)}</div>
            <span class="tag ${n.support.includes(`Independent`) || n.support.includes(`Pass`) ? `tag-positive` : `tag-neutral`}" style="margin-top:2px;">${escapeHtml(n.support)}</span>
          </td>
          <td style="font-size:0.875rem;">${escapeHtml(n.text)}</td>
        </tr>
      `).join(``);
    }

    function renderCharts() {
      if (typeof Chart === `undefined`) return;
      const c1 = getCssToken(`--data-1`);
      const c2 = getCssToken(`--data-2`);
      const c3 = getCssToken(`--data-3`);
      const c4 = getCssToken(`--data-4`);
      const cText = getCssToken(`--on-surface-variant`);
      const cGrid = getCssToken(`--outline-variant`);

      const ctxCefr = document.getElementById(`chart-cefr-trajectory`);
      if (ctxCefr) {
        const baseMap = { B1: 50, B2: 66, C1: 80 };
        const base = baseMap[appState.cefr] || 66;
        const boost = Math.min(8, Math.round(appState.hoursDone / 3));
        if (cefrChartInstance) cefrChartInstance.destroy();
        cefrChartInstance = new Chart(ctxCefr, {
          type: `line`,
          data: {
            labels: [`Baseline`, `Wk 2`, `Wk 4`, `Wk 6`, `Current`],
            datasets: [
              {
                label: `Assisted / Rehearsed (%)`,
                data: [base - 4, base + 4, base + 8, base + 12, Math.min(96, base + 14 + boost)],
                borderColor: c2,
                backgroundColor: c2,
                borderWidth: 2,
                tension: 0.25
              },
              {
                label: `Uncued Changed Task (%)`,
                data: [base - 12, base - 6, base - 1, base + 4, Math.min(92, base + 7 + boost)],
                borderColor: c1,
                backgroundColor: c1,
                borderWidth: 2.5,
                tension: 0.25
              },
              {
                label: `14-Day Delayed Check (%)`,
                data: [null, base - 9, base - 4, base + 1, Math.min(90, base + 5 + boost)],
                borderColor: c3,
                backgroundColor: c3,
                borderWidth: 2,
                borderDash: [5, 4],
                tension: 0.25
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: `bottom`, labels: { color: cText, boxWidth: 12 } } },
            scales: {
              y: { min: 30, max: 100, ticks: { color: cText }, grid: { color: cGrid } },
              x: { ticks: { color: cText }, grid: { display: false } }
            }
          }
        });
      }

      const ctxErr = document.getElementById(`chart-l1-errors`);
      if (ctxErr) {
        const ec = appState.errorCounts;
        if (errorChartInstance) errorChartInstance.destroy();
        errorChartInstance = new Chart(ctxErr, {
          type: `bar`,
          data: {
            labels: [`/h/ Elision-Intrusion`, `Stress vs Syllable`, `Adverb Placement`, `Make / Do Calques`],
            datasets: [{
              label: `Tagged Occurrences`,
              data: [ec.h_elision || 0, ec.rhythm || 0, ec.adverb || 0, ec.makedo || 0],
              backgroundColor: [c1, c2, c4, c3],
              borderRadius: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, ticks: { stepSize: 1, color: cText }, grid: { color: cGrid } },
              x: { ticks: { color: cText }, grid: { display: false } }
            }
          }
        });
      }
    }

    // =========================================================================
    // HOISTED INTERACTION HANDLERS (Always function declarations)
    // =========================================================================
    function setPerspective(role) {
      appState.perspective = IS_LEARNER_EDITION ? `student` : role; // the learner file has no Trainer Cockpit
      renderAll();
      persistState();
    }

    function setCefrLevel(level) {
      appState.cefr = level;
      renderAll();
      persistState();
    }

    function setCourseTrack(track) {
      appState.track = track;
      renderAll();
      persistState();
    }

    function loadLearnerPreset(key) {
      applyPresetData(key);
      renderAll();
      persistState();
    }

    // Choosing a different profile asks for confirmation first, because loading
    // it replaces the saved notes, islands and delayed checks.
    function requestLearnerPreset(key) {
      pendingPresetKey = key === appState.presetKey ? null : key;
      syncTopControls();
    }

    function confirmLearnerPreset() {
      const key = pendingPresetKey;
      pendingPresetKey = null;
      if (key) loadLearnerPreset(key);
      else syncTopControls();
      const sel = document.getElementById(`select-preset`);
      if (sel) sel.focus();
    }

    function cancelLearnerPreset() {
      pendingPresetKey = null;
      syncTopControls();
      const sel = document.getElementById(`select-preset`);
      if (sel) sel.focus();
    }

    function setCafMode(mode) {
      appState.cafMode = mode;
      renderKpis();
      renderCafSection();
      persistState();
    }

    function updateFrictionSlider(field, val) {
      const n = Number(val);
      if (field === `prep`) appState.prepSec = n;
      if (field === `novelty`) appState.novelty = n;
      if (field === `pressure`) appState.pressure = n;
      renderKpis();
      renderCafSection();
      persistState();
    }

    function setFluencyPreset(secs) {
      if (fluencyTimerId) {
        clearInterval(fluencyTimerId);
        fluencyTimerId = null;
      }
      fluencySecondsLeft = secs;
      fluencyTargetSec = secs;
      renderCafSection();
    }

    function toggleFluencyTimer() {
      if (fluencyTimerId) {
        clearInterval(fluencyTimerId);
        fluencyTimerId = null;
        renderCafSection();
        return;
      }
      // B1, W50: "Start recording with the countdown". The countdown waits until the
      // microphone is actually recording, so the recording covers the whole window.
      if (appState.recordWithCountdown && !(activeRecording && activeRecording.place === `fluency`)) {
        if (fluencyStarting) return;
        fluencyStarting = true;
        startRecording(`fluency`).then(() => {
          fluencyStarting = false;
          if (!fluencyTimerId) beginFluencyCountdown();
        });
        return;
      }
      beginFluencyCountdown();
    }

    function beginFluencyCountdown() {
      fluencyTimerId = setInterval(() => {
        if (fluencySecondsLeft > 0) {
          fluencySecondsLeft -= 1;
          if (fluencySecondsLeft === 0 && activeRecording && activeRecording.place === `fluency`) stopRecording();
          const disp = document.getElementById(`fluency-timer-display`);
          if (disp) {
            disp.textContent = formatSeconds(fluencySecondsLeft);
            disp.classList.toggle(`is-urgent`, fluencySecondsLeft <= 10);
          }
        } else {
          clearInterval(fluencyTimerId);
          fluencyTimerId = null;
          if (activeRecording && activeRecording.place === `fluency`) stopRecording();
          renderCafSection();
        }
      }, 1000);
      renderCafSection();
    }

    function resetFluencyTimer() {
      setFluencyPreset(60);
    }

    function selectErrorTag(tagId) {
      appState.selectedErrorTag = tagId;
      renderCafSection();
      persistState();
    }

    function logErrorOccurrence(tagId) {
      appState.errorCounts[tagId] = (appState.errorCounts[tagId] || 0) + 1;
      renderCafSection();
      renderCharts();
      persistState();
    }

    function selectFadingStage(stageNum) {
      appState.fadingStage = stageNum;
      renderKpis();
      renderFadingSection();
      persistState();
    }

    function startWaitCue() {
      if (waitTimerId) clearInterval(waitTimerId);
      waitDecisecondsLeft = 30;
      const disp = document.getElementById(`wait-timer-display`);
      if (disp) {
        disp.textContent = `3.0s`;
        disp.classList.remove(`is-ok`);
      }
      waitTimerId = setInterval(() => {
        if (waitDecisecondsLeft > 0) {
          waitDecisecondsLeft -= 1;
          const d = document.getElementById(`wait-timer-display`);
          if (d) d.textContent = `${(waitDecisecondsLeft / 10).toFixed(1)}s`;
        } else {
          clearInterval(waitTimerId);
          waitTimerId = null;
          const d = document.getElementById(`wait-timer-display`);
          if (d) {
            d.textContent = `0.0s · Prompt Ready`;
            d.classList.add(`is-ok`);
          }
        }
      }, 100);
    }

    function resetWaitCue() {
      if (waitTimerId) {
        clearInterval(waitTimerId);
        waitTimerId = null;
      }
      waitDecisecondsLeft = 30;
      const d = document.getElementById(`wait-timer-display`);
      if (d) {
        d.textContent = `3.0s`;
        d.classList.remove(`is-ok`);
      }
    }

    function scheduleDelayedCheck() {
      const titleEl = document.getElementById(`input-dq-title`);
      const daysEl = document.getElementById(`select-dq-days`);
      const msgEl = document.getElementById(`dq-form-msg`);
      if (!titleEl || !daysEl) return;
      const title = titleEl.value.trim();
      if (!title) {
        if (msgEl) {
          msgEl.style.color = `var(--error)`;
          msgEl.textContent = `Please enter a changed parallel task description before scheduling.`;
        }
        return;
      }
      const days = Number(daysEl.value) || 14;
      const iso = isoDaysFromToday(days);

      appState.delayedQueue.unshift({
        id: `dq-${Date.now()}`,
        title: title,
        dueDate: iso,
        status: `Scheduled (${days}d)`,
        outcome: `Pending`
      });
      titleEl.value = ``;
      renderKpis();
      renderFadingSection();
      // Set the confirmation after re-rendering, otherwise the re-render wipes it.
      const doneMsgEl = document.getElementById(`dq-form-msg`);
      if (doneMsgEl) {
        doneMsgEl.style.color = `var(--positive)`;
        doneMsgEl.textContent = `Scheduled delayed parallel check for ${iso}.`;
      }
      persistState();
    }

    function markDelayedOutcome(id, outcome) {
      const item = appState.delayedQueue.find(q => q.id === id);
      if (!item) return;
      item.outcome = outcome;
      // A3: a failed delayed check sends Support Fading back to Stage 2 (User Guide 3.2).
      const notice = document.getElementById(`delayed-queue-notice`);
      if (outcome === `Re-teach`) {
        appState.fadingStage = 2;
        if (notice) {
          notice.textContent = `Re-teach: '${item.title}' was not retained. Support Fading is back at Stage 2 (Independent Execution) for a new changed task.`;
          notice.hidden = false;
        }
      } else if (notice) {
        notice.hidden = true;
      }
      renderKpis();
      renderFadingSection();
      persistState();
    }

    function setFsiDrill(type) {
      appState.fsiDrill = type;
      renderFsiSection();
      persistState();
    }

    function cycleFsiItem(kind) {
      if (kind === `sub`) appState.fsiSubIndex += 1;
      if (kind === `trans`) appState.fsiTransIndex += 1;
      if (kind === `resp`) {
        appState.fsiRespIndex += 1;
        if (bufferTimerId) {
          clearInterval(bufferTimerId);
          bufferTimerId = null;
        }
        bufferDecisecondsLeft = 30;
      }
      renderFsiSection();
      persistState();
    }

    function startBufferTimer() {
      if (bufferTimerId) clearInterval(bufferTimerId);
      bufferDecisecondsLeft = 30;
      bufferTimerId = setInterval(() => {
        if (bufferDecisecondsLeft > 0) {
          bufferDecisecondsLeft -= 1;
          const el = document.getElementById(`buffer-timer-display`);
          if (el) {
            el.textContent = `${(bufferDecisecondsLeft / 10).toFixed(1)}s`;
            el.classList.toggle(`is-urgent`, bufferDecisecondsLeft <= 8);
          }
        } else {
          clearInterval(bufferTimerId);
          bufferTimerId = null;
          const el = document.getElementById(`buffer-timer-display`);
          if (el) el.textContent = `0.0s · Buffer Miss`;
        }
      }, 100);
    }

    function recordBufferAttempt(hit) {
      if (bufferTimerId) {
        clearInterval(bufferTimerId);
        bufferTimerId = null;
      }
      appState.fsiBufferTotal += 1;
      if (hit) appState.fsiBufferHits += 1;
      bufferDecisecondsLeft = 30;
      renderKpis();
      renderFsiSection();
      persistState();
    }

    function addLanguageIsland() {
      const tEl = document.getElementById(`input-island-title`);
      const brEl = document.getElementById(`input-island-bridge`);
      const msgEl = document.getElementById(`island-form-msg`);
      if (!tEl || !brEl) return;

      // A4: the passage is the three tiers joined together; the bridge is required (no automatic default).
      const title = tEl.value.trim();
      const tiers = readIslandTiers();
      const body = combineIslandTiers(tiers);
      const bridge = brEl.value.trim();

      if (!title || body.length < 15) {
        if (msgEl) {
          msgEl.style.color = `var(--error)`;
          msgEl.textContent = `Enter a topic title and at least 15 characters for the passage.`;
        }
        return;
      }
      if (!bridge) {
        if (msgEl) {
          msgEl.style.color = `var(--error)`;
          msgEl.textContent = `Add an interlocutor bridge question. Every island should end by handing the conversation back to your listener.`;
        }
        brEl.focus();
        return;
      }
      appState.islands.unshift({
        id: `isl-${Date.now()}`,
        title: title,
        body: body,
        bridge: bridge,
        verified: appState.perspective === `trainer`,
        tiers: tiers,
        author: appState.perspective === `trainer` ? `trainer` : `learner` // A8: learner islands go in the practice file
      });
      tEl.value = ``;
      [`input-island-tier1`, `input-island-tier2`, `input-island-tier3`].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = ``;
      });
      brEl.value = ``;
      updateIslandPreview();
      if (msgEl) {
        msgEl.style.color = `var(--positive)`;
        msgEl.textContent = `Island saved.`;
      }
      renderKpis();
      renderIslands();
      persistState();
    }

    function toggleIslandHide(id) {
      appState.hiddenIslands[id] = !appState.hiddenIslands[id];
      renderIslands();
    }

    function toggleIslandVerify(id) {
      const isl = appState.islands.find(i => i.id === id);
      if (!isl) return;
      isl.verified = !isl.verified;
      renderKpis();
      renderIslands();
      persistState();
    }

    function setIndustry(ind) {
      appState.industry = ind;
      appState.workplaceDraft = (INDUSTRY_WORKBENCH[ind] || INDUSTRY_WORKBENCH.Finance).sample;
      const draftEl = document.getElementById(`input-workplace-text`);
      if (draftEl) draftEl.value = appState.workplaceDraft;
      renderCafSection();
      renderWorkbenchSection();
      persistState();
    }

    function loadIndustrySample() {
      appState.workplaceDraft = (INDUSTRY_WORKBENCH[appState.industry] || INDUSTRY_WORKBENCH.Finance).sample;
      const el = document.getElementById(`input-workplace-text`);
      if (el) el.value = appState.workplaceDraft;
      renderWorkbenchSection();
      persistState();
    }

    function updateWorkplaceDraft(val) {
      appState.workplaceDraft = val;
      renderWorkbenchSection();
      persistState();
    }

    function setPragmaticTone(tone) {
      appState.pragmaticTone = tone;
      renderWorkbenchSection();
      persistState();
    }

    function queueWorkplaceToDelayed() {
      const iso = isoDaysFromToday(14);
      appState.delayedQueue.unshift({
        id: `dq-${Date.now()}`,
        title: `${appState.industry} Workplace Rewrite (Uncued)`,
        dueDate: iso,
        status: `Scheduled (14d)`,
        outcome: `Pending`
      });
      const msg = document.getElementById(`workbench-action-msg`);
      if (msg) msg.textContent = `Queued ${appState.industry} task for 14-day delayed check (${iso}).`;
      renderKpis();
      renderFadingSection();
      persistState();
    }

    function setSessionMinutes(value) {
      appState.sessionMinutes = Number(value) === 60 ? 60 : 75;
      renderKpis();
      renderPacingSection();
      persistState();
    }

    function logCompletedBlock() {
      const inc = appState.track === `35h` ? 0.75 : appState.sessionMinutes / 60;
      const cap = appState.track === `35h` ? 35 : 20;
      appState.hoursDone = Math.min(cap, appState.hoursDone + inc);
      renderKpis();
      renderCharts();
      persistState();
    }

    function addDiagnosticNote() {
      const supEl = document.getElementById(`select-note-support`);
      const txtEl = document.getElementById(`input-note-text`);
      if (!supEl || !txtEl) return;
      const text = txtEl.value.trim();
      if (!text) return;

      appState.notes.unshift({
        date: todayIso(),
        focus: `${appState.industry} · ${appState.cafMode.toUpperCase()}`,
        support: supEl.value,
        text: text
      });
      txtEl.value = ``;
      renderDiagnosticNotes();
      persistState();
    }

    function exportDossier() {
      const lines = [
        `ADULT PROFESSIONAL ENGLISH COACHING DOSSIER`,
        `Date: ${todayIso()} | CEFR: ${appState.cefr} | Track: ${appState.track} | Hours: ${appState.hoursDone.toFixed(1)}`,
        `Profile: ${IS_LEARNER_EDITION ? `Learner Edition` : appState.presetKey === BLANK_PROFILE_KEY ? BLANK_PROFILE_NAME : PRESETS[appState.presetKey] ? PRESETS[appState.presetKey].name : appState.industry}`,
        ``,
        `--- PROGRAM GOAL (TOOL T1 NEEDS MATRIX) ---`,
        ...programGoalExportLines(),
        ``,
        `--- DIAGNOSTIC INTAKE SUMMARY ---`,
        ...intakeSummaryExportLines(),
        ``,
        `--- DIAGNOSTIC ERROR COUNTS ---`,
        `/h/ Elision & Intrusion: ${appState.errorCounts.h_elision}`,
        `Stress vs. Syllable Timing: ${appState.errorCounts.rhythm}`,
        `Adverb Placement: ${appState.errorCounts.adverb}`,
        `Make / Do Collocations: ${appState.errorCounts.makedo}`,
        ``,
        `--- LANGUAGE ISLANDS (${appState.islands.length}) ---`,
        ...appState.islands.map(i => `* ${i.title} [${i.verified ? `Verified` : `Draft`}]: ${i.body} (Bridge: ${i.bridge})`),
        ``,
        `--- 14-DAY DELAYED CHECK QUEUE ---`,
        ...appState.delayedQueue.map(q => `* ${q.dueDate} | ${q.title} | ${q.outcome}`),
        ``,
        `--- DIAGNOSTIC NOTES ---`,
        ...appState.notes.map(n => `* ${n.date} [${n.support}] ${n.focus}: ${n.text}`)
      ];
      const filename = `coaching_dossier_${appState.cefr.toLowerCase()}.txt`;
      if (window.notebookAppApi && typeof window.notebookAppApi.triggerFileDownload === `function`) {
        window.notebookAppApi.triggerFileDownload({
          content: lines.join(`\n`),
          contentType: `text/plain`,
          encoding: `UTF-8`,
          filename: filename
        });
        return;
      }
      downloadTextFile(filename, lines.join(`\n`), `text/plain`);
    }

    function resetWorkspace(btn) {
      if (btn.dataset.armed !== `true`) {
        btn.dataset.armed = `true`;
        btn.textContent = `Confirm Reset`;
        setTimeout(() => {
          if (btn.dataset.armed === `true`) {
            btn.dataset.armed = `false`;
            btn.textContent = `Reset`;
          }
        }, 3500);
        return;
      }
      btn.dataset.armed = `false`;
      btn.textContent = `Reset`;
      applyPresetData(appState.presetKey);
      appState.fsiBufferHits = 0;
      appState.fsiBufferTotal = 0;
      renderAll();
      persistState();
    }

    // =========================================================================
    // INITIALIZATION
    // =========================================================================
    async function initWorkbench() {
      if (IS_LEARNER_EDITION) applyEmptyLearnerData(); // Q6: the learner file starts empty
      else applyPresetData(`finance`);
      await loadSavedState();
      if (IS_LEARNER_EDITION) appState.perspective = `student`;
      renderAll();
      renderStorageNotice();
      loadAllRecordings().then(() => {
        renderIslands();
        renderCafSection();
        renderFadingSection();
      });
      if (window.notebookAppApi && typeof window.notebookAppApi.notifyAppReady === `function`) {
        window.notebookAppApi.notifyAppReady();
      }
    }

    // If the console stays open past midnight, refresh the dates when the user comes back to it.
    document.addEventListener(`visibilitychange`, () => {
      if (document.visibilityState === `visible` && lastRenderedDayIso && lastRenderedDayIso !== todayIso()) {
        renderAll();
      }
    });

    document.addEventListener(`DOMContentLoaded`, initWorkbench);
