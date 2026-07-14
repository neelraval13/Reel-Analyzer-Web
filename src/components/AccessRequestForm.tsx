"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";

type Status = "idle" | "submitting" | "success" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Border-color is kept out of the base so the email field can swap it cleanly
// when invalid - only ever one border-color utility applies at a time.
const baseField =
  "w-full rounded-lg border bg-bg px-3 py-2 text-base text-text placeholder:text-muted/50 focus:outline-none sm:text-sm";
const normalBorder = "border-border focus:border-accent";
const fieldClass = `${baseField} ${normalBorder}`;

const Req: React.FC = () => (
  <span className="text-accent" aria-hidden>
    {" "}
    *
  </span>
);

const AccessRequestForm: React.FC = () => {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const emailInvalid = email.length > 0 && !EMAIL.test(email);
  const reasonLen = reason.trim().length;
  const submitting = status === "submitting";

  const formatPhone = (digits: string): string =>
    digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

  const submit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      setStatus("error");
      setError("First and last name are required.");
      return;
    }
    if (!EMAIL.test(email)) {
      setStatus("error");
      setError("Enter a valid email address.");
      return;
    }
    if (phone.length !== 10) {
      setStatus("error");
      setError("Enter a 10-digit WhatsApp number.");
      return;
    }
    if (reasonLen < 10) {
      setStatus("error");
      setError("Tell us a little more - at least 10 characters.");
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/access-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          middleName,
          lastName,
          email,
          phone,
          reason,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setStatus("error");
        setError(data.error ?? "Could not submit your request.");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-border bg-bg p-5">
        <p className="font-display text-lg font-semibold text-text">
          Request sent
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Thanks. If it&rsquo;s a fit, you&rsquo;ll get an invite with a key to
          paste into the shortcut.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {/* All fields lock together while the request is in flight - a disabled
          fieldset natively disables every control inside it. */}
      <fieldset disabled={submitting} className="space-y-4 disabled:opacity-60">
        {/* Name - first / middle / last */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="ar-first" className="mb-1 block text-xs font-medium text-muted">
              First name
              <Req />
            </label>
            <input
              id="ar-first"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="Neel"
              autoComplete="given-name"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="ar-middle" className="mb-1 block text-xs font-medium text-muted">
              Middle name
            </label>
            <input
              id="ar-middle"
              value={middleName}
              onChange={(event) => setMiddleName(event.target.value)}
              placeholder="optional"
              autoComplete="additional-name"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="ar-last" className="mb-1 block text-xs font-medium text-muted">
              Last name
              <Req />
            </label>
            <input
              id="ar-last"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Raval"
              autoComplete="family-name"
              className={fieldClass}
            />
          </div>
        </div>

        {/* Email - validated as you type and on submit */}
        <div>
          <label htmlFor="ar-email" className="mb-1 block text-xs font-medium text-muted">
            Email
            <Req />
          </label>
          <input
            id="ar-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={emailInvalid}
            className={`${baseField} ${emailInvalid ? "border-[#ef8079]" : normalBorder}`}
          />
          {emailInvalid ? (
            <p className="mt-1 text-xs text-[#ef8079]">
              That email doesn&rsquo;t look right yet.
            </p>
          ) : null}
        </div>

        {/* WhatsApp - fixed +91, exactly 10 digits, numbers only */}
        <div>
          <label htmlFor="ar-phone" className="mb-1 block text-xs font-medium text-muted">
            WhatsApp number
            <Req />
          </label>
          <div className="flex">
            <span className="inline-flex select-none items-center rounded-l-lg border border-r-0 border-border bg-surface-2 px-3 font-mono text-sm text-muted">
              +91
            </span>
            <input
              id="ar-phone"
              type="tel"
              inputMode="numeric"
              value={formatPhone(phone)}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="97319 10202"
              autoComplete="tel-national"
              className="w-full rounded-r-lg border border-border bg-bg px-3 py-2 font-mono text-base text-text placeholder:text-muted/50 focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>
          <p className="mt-1 text-xs text-muted">{phone.length}/10 digits</p>
        </div>

        {/* Reason - min 10 chars */}
        <div>
          <label htmlFor="ar-reason" className="mb-1 block text-xs font-medium text-muted">
            What would you use it for?
            <Req />
          </label>
          <textarea
            id="ar-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="A sentence or two on how you'd use it."
            rows={3}
            className={`${fieldClass} resize-y`}
          />
          <p className="mt-1 text-xs text-muted">
            {reasonLen < 10
              ? `at least 10 characters (${reasonLen}/10)`
              : `${reasonLen} characters`}
          </p>
        </div>
      </fieldset>

      {status === "error" ? (
        <p className="text-sm text-[#ef8079]" aria-live="polite">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Sending
          </>
        ) : (
          "Request access"
        )}
      </button>
    </form>
  );
};

export default AccessRequestForm;
