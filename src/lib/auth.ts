import "server-only";
import { cookies } from "next/headers";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * True when the current request carries a valid admin session cookie.
 *
 * Uses `next/headers`, so this is only callable from server components and
 * route handlers (the Node runtime), never middleware. Middleware reads
 * the cookie off the request directly instead.
 */
export async function requireAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}
