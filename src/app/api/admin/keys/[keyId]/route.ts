import { NextResponse } from "next/server";

import { ApiError, revokeKey } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

/**
 * DELETE /api/admin/keys/{keyId}
 *
 * Revokes a key. `params` is a Promise in the App Router (Next 15+), so it
 * is awaited before use.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ keyId: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { keyId } = await params;
  const id = Number(keyId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid key id" }, { status: 400 });
  }

  try {
    await revokeKey(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Upstream request failed" },
      { status: 502 },
    );
  }
}
