"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";

type Status = "idle" | "submitting" | "error";

const AdminLoginPage: React.FC = () => {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const submit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!password) {
      setStatus("error");
      setError("Enter the password.");
      return;
    }
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setError(data.error ?? "Could not sign in.");
        return;
      }
      // Cookie is set by the response; navigate to the gated page and let the
      // server component re-read it.
      router.push("/admin");
      router.refresh();
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface">
            <Lock className="h-4 w-4 text-accent" aria-hidden />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-text">
            Reel Analyzer admin
          </span>
        </div>

        <form onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="admin-password" className="sr-only">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-text placeholder:text-muted/60 focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          {status === "error" ? (
            <p className="text-sm text-text" aria-live="polite">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Signing in
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>
      </div>
    </main>
  );
};

export default AdminLoginPage;
