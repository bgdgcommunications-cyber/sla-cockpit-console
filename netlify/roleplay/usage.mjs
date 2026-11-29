// =========================================================================
// ROLEPLAY PRACTICE: daily usage limit per access code (server side)
//
// Each AI request writes one tiny entry, named usage/<code label>/<day>/<id>,
// to a Netlify Blobs store. The count is the number of entries for that code
// and day. Nothing is read, changed and written back, so two requests at the
// same moment can't overwrite each other (Netlify advises against
// read-modify-write counters on Blobs). Entries contain no learner text: only
// the code's label, the day (UTC) and the kind of request.
//
// ROLEPLAY_DAILY_LIMIT (environment variable) sets the limit per code per day
// (default 300 AI requests, roughly 25 complete roleplays). Days start at
// midnight UTC (1 a.m. in Paris in winter, 2 a.m. in summer).
// The same entries give a simple usage report per organization.
// =========================================================================

import { randomUUID } from 'node:crypto';

export const DEFAULT_DAILY_LIMIT = 300;
const STORE_NAME = 'roleplay-usage';

export function dailyLimit(env) {
  const n = Number.parseInt(String(env.ROLEPLAY_DAILY_LIMIT || ''), 10);
  return Number.isInteger(n) && n > 0 ? n : DEFAULT_DAILY_LIMIT;
}

export function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

// store: an object with list({ prefix }) and set(key, value), such as a Netlify Blobs store.
export function createUsageCounter(store) {
  return {
    async count(label, day) {
      const { blobs } = await store.list({ prefix: `usage/${label}/${day}/` });
      return blobs.length;
    },
    async record(label, day, task) {
      await store.set(`usage/${label}/${day}/${randomUUID()}`, task);
    }
  };
}

// The real store, opened only when a request needs it (Netlify supplies the credentials).
export async function netlifyUsageCounter() {
  const { getStore } = await import('@netlify/blobs');
  return createUsageCounter(getStore({ name: STORE_NAME, consistency: 'strong' }));
}
