import { createHmac } from "node:crypto";

import { NextResponse } from "next/server";

import { env } from "@/lib/env";

/**
 * POST /api/access-request
 *
 * Public, unauthenticated. Expects:
 *   { firstName, middleName?, lastName, email, phone, reason }
 * where `phone` is the 10 local digits (no +91). This route is the gatekeeper:
 * it re-validates every field, derives the combined name, the +91 phone, and
 * the wa.me link, signs the payload with SHEETS_HMAC_SECRET, and forwards it
 * to the Google Apps Script web app.
 *
 * The signature is what lets the (necessarily "Anyone"-accessible) Apps Script
 * trust the request - only a caller holding the secret can produce a valid
 * `sig`, and the secret never leaves the server.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEN_DIGITS = /^\d{10}$/;

function field(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let firstName = "";
  let middleName = "";
  let lastName = "";
  let email = "";
  let phone = "";
  let reason = "";

  try {
    const body = (await request.json()) as Record<string, unknown>;
    firstName = field(body.firstName);
    middleName = field(body.middleName);
    lastName = field(body.lastName);
    email = field(body.email);
    phone = field(body.phone);
    reason = field(body.reason);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Validation - mirrors the client, but the client is never the gatekeeper.
  if (!firstName || !lastName) {
    return NextResponse.json(
      { error: "First and last name are required." },
      { status: 400 },
    );
  }
  if (firstName.length > 60 || middleName.length > 60 || lastName.length > 60) {
    return NextResponse.json(
      { error: "Names must be 60 characters or fewer." },
      { status: 400 },
    );
  }
  if (!EMAIL.test(email) || email.length > 200) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (!TEN_DIGITS.test(phone)) {
    return NextResponse.json(
      { error: "Enter a 10-digit WhatsApp number." },
      { status: 400 },
    );
  }
  if (reason.length < 10) {
    return NextResponse.json(
      { error: "Tell us a little more - at least 10 characters." },
      { status: 400 },
    );
  }
  if (reason.length > 2000) {
    return NextResponse.json(
      { error: "Please keep the reason under 2000 characters." },
      { status: 400 },
    );
  }

  const webhook = env.accessWebhookUrl;
  const secret = env.accessSheetSecret;
  if (!webhook || !secret) {
    return NextResponse.json(
      { error: "Access requests aren't set up yet." },
      { status: 503 },
    );
  }

  const full = [firstName, middleName, lastName].filter(Boolean).join(" ");
  const phoneFull = `+91${phone}`;
  const whatsappLink = `https://wa.me/91${phone}`;
  const ts = Date.now();

  // The canonical string must match the Apps Script byte for byte. A JSON
  // array in a fixed order sidesteps key-ordering and delimiter ambiguity,
  // and JSON.stringify is identical across Node and Apps Script's V8.
  const canonical = JSON.stringify([
    ts,
    firstName,
    middleName,
    lastName,
    full,
    email,
    phoneFull,
    whatsappLink,
    reason,
  ]);
  const sig = createHmac("sha256", secret).update(canonical).digest("hex");

  const payload = {
    name: { first: firstName, middle: middleName, last: lastName, full },
    email,
    phone: phoneFull,
    whatsappLink,
    reason,
    ts,
    sig,
  };

  // Node fetch follows the Apps Script 302 -> 200 redirect (no CORS in this
  // server-to-server hop). But Apps Script always replies 200, even when it
  // rejects the request - so success is the JSON body ({ ok: true }), not the
  // status. This way a secret mismatch surfaces as an error, not a silent pass.
  let accepted = false;
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const result = (await res.json().catch(() => null)) as {
        ok?: boolean;
      } | null;
      accepted = result?.ok === true;
    }
  } catch {
    accepted = false;
  }

  if (!accepted) {
    return NextResponse.json(
      { error: "Could not submit your request. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
