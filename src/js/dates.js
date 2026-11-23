    // =========================================================================
    // LOCAL DATE HELPERS
    // Every date is a calendar day in the user's own time zone, stored as
    // `YYYY-MM-DD`. Never use toISOString() for this: it converts to UTC and
    // shifts the day backwards in France (UTC+1/+2).
    // =========================================================================
    const MONTHS_SHORT = [`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`];
    const MS_PER_DAY = 86400000;

    function getToday() {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    function addDays(date, days) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    }

    function toLocalIsoDate(date) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, `0`)}-${String(date.getDate()).padStart(2, `0`)}`;
    }

    function parseLocalIsoDate(iso) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ``).trim());
      if (!m) return null;
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      return d.getMonth() === Number(m[2]) - 1 ? d : null;
    }

    function todayIso() {
      return toLocalIsoDate(getToday());
    }

    function isoDaysFromToday(days) {
      return toLocalIsoDate(addDays(getToday(), days));
    }

    // Whole calendar days from one YYYY-MM-DD date to another (rounding absorbs daylight-saving hours).
    function daysBetweenIso(fromIso, toIso) {
      const a = parseLocalIsoDate(fromIso);
      const b = parseLocalIsoDate(toIso);
      if (!a || !b) return null;
      return Math.round((b - a) / MS_PER_DAY);
    }

    function shiftIsoDate(iso, days) {
      const d = parseLocalIsoDate(iso);
      return d ? toLocalIsoDate(addDays(d, days)) : iso;
    }

    // "Due in 5 days" · "Due in 1 day" · "Due today" · "Overdue by 1 day" · "Overdue by 2 days"
    function formatDueStatus(dueIso) {
      const n = daysBetweenIso(todayIso(), dueIso);
      if (n === null) return null;
      if (n === 0) return `Due today`;
      if (n > 0) return `Due in ${n} day${n === 1 ? `` : `s`}`;
      return `Overdue by ${-n} day${n === -1 ? `` : `s`}`;
    }

    // "Dec 07" (used in the delay-window options)
    function formatMonthDay(date) {
      return `${MONTHS_SHORT[date.getMonth()]} ${String(date.getDate()).padStart(2, `0`)}`;
    }

    // "Nov 23, 2026" (used for "Last feedback imported: …")
    function formatLongDate(iso) {
      const d = parseLocalIsoDate(iso);
      return d ? `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : String(iso || ``);
    }

    // "23 NOV 2026" (used in the header)
    function formatHeaderDate(date) {
      return `${String(date.getDate()).padStart(2, `0`)} ${MONTHS_SHORT[date.getMonth()].toUpperCase()} ${date.getFullYear()}`;
    }
