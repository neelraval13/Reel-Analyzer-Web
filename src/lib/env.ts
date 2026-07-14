import "server-only";

/**
 * Server-only environment configuration.
 *
 * None of these are NEXT_PUBLIC_, so they are never bundled into client
 * code. The `server-only` import above turns any accidental import from a
 * Client Component into a build error, which is the guarantee that keeps
 * secrets out of the browser.
 *
 * Each value is a getter so it is validated on first access at runtime
 * rather than at module load, which avoids spurious build-time failures.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Add it to .env.local (see .env.local.example).`,
    );
  }
  return value;
}

function optional(name: string): string | undefined {
  return process.env[name] || undefined;
}

export const env = {
  /** Base URL of the Python API on Render, no trailing slash. */
  get apiUrl(): string {
    return required("REEL_ANALYZER_API_URL").replace(/\/+$/, "");
  },
  /** Upstream admin bearer token (the Python service's ADMIN_TOKEN). */
  get adminToken(): string {
    return required("REEL_ANALYZER_ADMIN_TOKEN");
  },
  /** Password to sign in to this dashboard. */
  get adminPassword(): string {
    return required("ADMIN_PASSWORD");
  },
  /** Secret used to sign the session cookie. */
  get sessionSecret(): string {
    return required("SESSION_SECRET");
  },
  /**
   * API key used by the public "try it" demo, server-side only. Mint a
   * key for a `demo` user. Optional: when unset, the demo route reports
   * that it is not configured and the UI shows a disabled state.
   */
  get demoKey(): string | undefined {
    return optional("REEL_ANALYZER_DEMO_KEY");
  },
  /**
   * Webhook the access-request form posts to (Slack/Discord-style
   * incoming webhook, or any endpoint that accepts a JSON body).
   * Optional: when unset, the form route reports it is not configured.
   */
  get accessWebhookUrl(): string | undefined {
    return optional("ACCESS_REQUEST_WEBHOOK_URL");
  },
  /**
   * Shared secret for signing access-request submissions (HMAC-SHA256). The
   * same value must be set as a Script Property in the Apps Script that
   * appends to the sheet, so only signed requests are accepted. Optional:
   * when unset, the access-request route reports it is not configured.
   */
  get accessSheetSecret(): string | undefined {
    return optional("SHEETS_HMAC_SECRET");
  },
};
