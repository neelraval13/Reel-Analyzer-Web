import { NextResponse } from "next/server";

import { ApiError, createKey, listKeys } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

/**
 * /api/admin/keys
 *
 *   GET  - list key metadata
 *   POST - create a key (body: { user_id, name }), returns the plaintext once
 *
 * Both proxy to the Python admin API and require a valid session, checked
 * here rather than relying on middleware alone.
 */

function fromApiError(err: unknown): NextResponse {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  return NextResponse.json(
    { error: "Upstream request failed" },
    { status: 502 },
  );
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await listKeys());
  } catch (err) {
    return fromApiError(err);
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let userId = "";
  let name = "";
  try {
    const body = (await request.json()) as {
      user_id?: unknown;
      name?: unknown;
    };
    userId = typeof body.user_id === "string" ? body.user_id.trim() : "";
    name = typeof body.name === "string" ? body.name.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!userId || !name) {
    return NextResponse.json(
      { error: "Both user_id and name are required." },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await createKey(userId, name), { status: 201 });
  } catch (err) {
    return fromApiError(err);
  }
}
