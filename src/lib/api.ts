import "server-only";

import { env } from "@/lib/env";
import type { AnalyzeResponse, CreatedKey, KeyMetadata } from "@/lib/types";

/**
 * Server-side client for the Python API.
 *
 * Admin calls attach the admin bearer token; the public demo attaches a
 * separate demo key. Because this module is `server-only`, no token can be
 * bundled into client code - the browser only ever talks to this app's own
 * route handlers, which call these functions.
 */

/** Thrown when the upstream API returns a non-2xx response. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Fixed prompt for the public demo, so callers can't inject their own. */
const DEMO_PROMPT = "Summarize what happens in this reel in a few sentences.";

async function apiFetch(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<Response> {
  return fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    // Always fresh, never cached.
    cache: "no-store",
  });
}

async function detailOf(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: unknown };
    return typeof body.detail === "string"
      ? body.detail
      : `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

/** GET /admin/keys - list key metadata (no secrets). */
export async function listKeys(): Promise<KeyMetadata[]> {
  const res = await apiFetch("/admin/keys", env.adminToken);
  if (!res.ok) throw new ApiError(res.status, await detailOf(res));
  return res.json() as Promise<KeyMetadata[]>;
}

/** POST /admin/keys - issue a new key. The plaintext is returned once. */
export async function createKey(
  userId: string,
  name: string,
): Promise<CreatedKey> {
  const res = await apiFetch("/admin/keys", env.adminToken, {
    method: "POST",
    body: JSON.stringify({ user_id: userId, name }),
  });
  if (!res.ok) throw new ApiError(res.status, await detailOf(res));
  return res.json() as Promise<CreatedKey>;
}

/** DELETE /admin/keys/{id} - revoke a key. */
export async function revokeKey(keyId: number): Promise<void> {
  const res = await apiFetch(`/admin/keys/${keyId}`, env.adminToken, {
    method: "DELETE",
  });
  if (!res.ok) throw new ApiError(res.status, await detailOf(res));
}

/**
 * POST /v1/analyze using the public demo key. The prompt is fixed; the
 * caller only supplies the reel URL. Throws ApiError(503) when no demo key
 * is configured, and surfaces the API's own 429 when the daily cap is hit.
 */
export async function runDemoAnalysis(url: string): Promise<AnalyzeResponse> {
  const key = env.demoKey;
  if (!key) {
    throw new ApiError(503, "The live demo is not configured.");
  }
  const res = await apiFetch("/v1/analyze", key, {
    method: "POST",
    body: JSON.stringify({ url, prompt: DEMO_PROMPT }),
  });
  if (!res.ok) throw new ApiError(res.status, await detailOf(res));
  return res.json() as Promise<AnalyzeResponse>;
}
