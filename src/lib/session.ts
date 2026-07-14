import { SignJWT, jwtVerify } from "jose";

/**
 * Session token logic, kept deliberately pure.
 *
 * This module imports neither `next/headers` nor `server-only`, so it is
 * safe to use from middleware (which runs in the Edge runtime) as well as
 * from Node route handlers. It only knows how to mint and verify a signed
 * token - reading and writing the cookie itself lives elsewhere
 * (lib/auth.ts for server components/handlers, the login route for
 * setting it, middleware for checking it).
 */

/** Name of the cookie that holds the admin session token. */
export const SESSION_COOKIE = "ra_admin_session";

/** Session lifetime in seconds (12 hours). */
export const SESSION_MAX_AGE = 60 * 60 * 12;

function secret(): Uint8Array {
  const value = process.env.SESSION_SECRET;
  if (!value) {
    throw new Error("Missing SESSION_SECRET environment variable.");
  }
  return new TextEncoder().encode(value);
}

/** Mint a signed session token for an authenticated admin. */
export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
}

/** Verify a session token. Returns true only for a valid admin session. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret(), {
      algorithms: ["HS256"],
    });
    return payload.role === "admin";
  } catch {
    return false;
  }
}
