"use strict";

/**
 * Integration points for a future production backend.
 * This file is intentionally free of secrets. API keys, gateway secrets
 * and model credentials must live on a server, never in frontend code.
 */
const Integrations = {
  backend: {
    baseUrl: null,
    /**
     * Production shape:
     *   POST {baseUrl}/v1/attempts
     *   Authorization: session cookie issued by the backend
     */
    async saveAttempt(attempt) {
      return { ok: true, mode: "local-only", attemptId: attempt.id };
    },
    async syncProfile(profile) {
      return { ok: true, mode: "local-only", profile };
    }
  },
  payments: {
    /**
     * Production shape:
     *   POST {baseUrl}/v1/checkout/session
     *   body: { userId, sku, cycle, successUrl, cancelUrl }
     *   response: { redirectUrl } from Stripe or Razorpay, created server-side.
     * The browser must collect card/UPI data only on the gateway page.
     */
    async createCheckoutSession(order) {
      return {
        mode: "prototype",
        provider: null,
        order,
        message: "No payment provider is connected. This session only updates local demonstration state."
      };
    }
  },
  ai: {
    /**
     * Production shape:
     *   POST {baseUrl}/v1/tutor
     *   The server holds the provider key, applies subject guardrails,
     *   and returns a grounded explanation. The browser sends topic context
     *   and the signed-in user id, never a provider secret.
     */
    async complete(request) {
      return {
        mode: "rule-based-demo",
        request,
        text: null
      };
    }
  }
};
