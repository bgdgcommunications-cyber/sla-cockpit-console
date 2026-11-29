    // =========================================================================
    // ROLEPLAY PRACTICE: talking to the server function (/api/roleplay)
    // Turns every outcome into one of the approved messages (W73).
    // =========================================================================
    const RP_API_URL = `/api/roleplay`;

    const RP_MESSAGES = {
      offline: `Roleplay Practice needs an internet connection. Please check your connection and try again.`,
      access_code: `That access code didn't work. Please check it with your trainer.`,
      busy: `The AI service is busy right now. Please wait a minute and try again.`,
      not_usable_suffix: `Try describing a work conversation, such as a meeting, a call or a negotiation.`,
      other: `Something went wrong. Please try again in a moment. Your conversation is still here.`,
      turn_limit: `You've reached the message limit for this roleplay. Click End and Get Feedback to see how you did.`,
      // Added after the independent review (W97–W99), approved by Sam on November 29, 2026:
      trainer_only: `Only the trainer code can save changes to a scenario. Unlock Roleplay Practice with your trainer code and try again.`, // W97
      daily_limit: `Today's practice limit for your access code has been reached. Please try again tomorrow.`,                            // W98
      unsigned: `This scenario can't be used. Please choose another scenario, or ask your trainer for a new link.`                         // W99
    };

    class RpApiError extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
      }
    }

    // Sends one job to the server. Resolves with the answer, or rejects with an RpApiError
    // whose message is ready to show to the learner.
    async function rpCall(task, fields = {}) {
      if (location.protocol === `file:`) throw new RpApiError(`offline`, RP_MESSAGES.offline);
      let res;
      try {
        res = await fetch(RP_API_URL, {
          method: `POST`,
          headers: { 'Content-Type': `application/json` },
          body: JSON.stringify(Object.assign({ task, accessCode: rpState.accessCode }, fields))
        });
      } catch (err) {
        throw new RpApiError(`offline`, RP_MESSAGES.offline);
      }
      let data = null;
      try { data = await res.json(); } catch (err) { data = null; }
      if (res.ok && data) return data;

      const code = data && typeof data.error === `string` ? data.error : ``;
      if (res.status === 401 || code === `access_code`) throw new RpApiError(`access_code`, RP_MESSAGES.access_code);
      if (code === `busy` || (res.status === 429 && !code)) throw new RpApiError(`busy`, RP_MESSAGES.busy);
      if (code === `turn_limit`) throw new RpApiError(`turn_limit`, RP_MESSAGES.turn_limit);
      if (code === `daily_limit`) throw new RpApiError(`daily_limit`, RP_MESSAGES.daily_limit);
      if (code === `trainer_only`) throw new RpApiError(`trainer_only`, RP_MESSAGES.trainer_only);
      if (code === `unsigned`) throw new RpApiError(`unsigned`, RP_MESSAGES.unsigned);
      if (code === `not_usable`) {
        const reason = data && typeof data.reason === `string` ? data.reason.trim() : ``;
        throw new RpApiError(`not_usable`, `${reason ? `${reason} ` : ``}${RP_MESSAGES.not_usable_suffix}`);
      }
      throw new RpApiError(code || `other`, RP_MESSAGES.other);
    }
