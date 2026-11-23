    // =========================================================================
    // WEEKLY PRACTICE ROUTINE (A7, Student Portal only)
    // User Guide section 4, five-day sequence. Wording approved by Sam on
    // 2026-11-23 (T13, W34). Start New Week also clears the 7 Tools
    // "Practiced this week" ticks (Q5).
    // =========================================================================
    const WEEKLY_ROUTINE = [
      { day: 1, when: `Day 1 · After your session`, task: `Review your trainer's notes and tagged errors.`, href: `#sec-pacing`, link: `Go to 05 Pacing & Analytics` },
      { day: 2, when: `Day 2 · 15 minutes`, task: `Substitution and expansion drills.`, href: `#sec-fsi`, link: `Go to 03 FSI Drills & Language Islands` },
      { day: 3, when: `Day 3 · 15 minutes`, task: `Script, polish and rehearse your next Language Island.`, href: `#sec-fsi`, link: `Go to 03 FSI Drills & Language Islands` },
      { day: 4, when: `Day 4 · 15 minutes`, task: `Softening and contrastive practice.`, href: `#sec-workbench`, link: `Go to 04 70/30 Workplace Workbench` },
      { day: 5, when: `Day 5 · Before your next session`, task: `Prepare a real workplace text (an email, a slide, talking points) to bring to your session.`, href: `#sec-workbench`, link: `Go to 04 70/30 Workplace Workbench` }
    ];

    function createNewRoutineWeek() {
      return { weekStartedOn: todayIso(), done: { 1: false, 2: false, 3: false, 4: false, 5: false } };
    }

    function migrateRoutine(saved) {
      const r = createNewRoutineWeek();
      if (!isPlainObject(saved)) return r;
      if (typeof saved.weekStartedOn === `string` && parseLocalIsoDate(saved.weekStartedOn)) r.weekStartedOn = saved.weekStartedOn;
      if (isPlainObject(saved.done)) WEEKLY_ROUTINE.forEach(d => { r.done[d.day] = saved.done[d.day] === true; });
      return r;
    }

    function routineDoneCount() {
      return WEEKLY_ROUTINE.filter(d => appState.routine.done[d.day]).length;
    }

    function renderRoutineProgress() {
      const progress = document.getElementById(`routine-progress`);
      if (progress) progress.textContent = `${routineDoneCount()} / 5 days done`;
    }

    function renderWeeklyRoutine() {
      if (appState.perspective !== `student`) return;
      const r = appState.routine;
      const week = document.getElementById(`routine-week`);
      if (week) week.textContent = `Week started ${formatMonthDay(parseLocalIsoDate(r.weekStartedOn) || getToday())}`;
      renderRoutineProgress();
      const list = document.getElementById(`routine-days`);
      if (!list) return;
      list.innerHTML = WEEKLY_ROUTINE.map(d => `
        <div class="routine-day ${r.done[d.day] ? `is-done` : ``}" id="routine-row-${d.day}">
          <label class="check-row">
            <input type="checkbox" id="routine-day-${d.day}" ${r.done[d.day] ? `checked` : ``} onchange="toggleRoutineDay(${d.day}, this.checked)">
            <span><strong>${escapeHtml(d.when)}:</strong> ${escapeHtml(d.task)}</span>
          </label>
          <a class="jump-link" href="${d.href}">${escapeHtml(d.link)}</a>
        </div>
      `).join(``);
    }

    function toggleRoutineDay(day, checked) {
      appState.routine.done[day] = !!checked;
      const row = document.getElementById(`routine-row-${day}`);
      if (row) row.classList.toggle(`is-done`, !!checked);
      renderRoutineProgress();
      persistState();
    }

    function startNewRoutineWeek() {
      appState.routine = createNewRoutineWeek();
      appState.toolPracticed = {};
      renderWeeklyRoutine();
      renderCommunicationTools();
      persistState();
    }
