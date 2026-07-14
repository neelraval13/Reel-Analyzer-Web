/**
 * Types mirroring the Python API's admin key models.
 *
 * These are hand-maintained to match the FastAPI Pydantic models. If the
 * API contract grows, generating them from the live /openapi.json with
 * `openapi-typescript` would keep them in sync automatically.
 */

/** A key as returned by GET /admin/keys (metadata only, never the secret). */
export interface KeyMetadata {
  id: number;
  user_id: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
  /** 1 = active, 0 = revoked. */
  active: number;
}

/** The one-time response from POST /admin/keys. */
export interface CreatedKey {
  key_id: number;
  user_id: string;
  name: string;
  created_at: string;
  /** Plaintext key, shown exactly once. */
  api_key: string;
  warning: string;
}

/** Response from POST /v1/analyze on the Python API. */
export interface AnalyzeResponse {
  success: boolean;
  analysis: string | null;
  analysis_structured: unknown | null;
  error: string | null;
  error_type: string | null;
  duration_seconds: number;
  cache_hit: boolean;
  cache_layer: string | null;
  structured_available: boolean;
  fallback_reason: string | null;
}
