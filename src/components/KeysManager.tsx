"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, LogOut, RefreshCw } from "lucide-react";

import type { CreatedKey, KeyMetadata } from "@/lib/types";

const fieldClass =
  "w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-text placeholder:text-muted/60 focus:border-accent focus:outline-none sm:text-sm";

const formatDate = (iso: string | null): string => {
  if (!iso) return "never";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const KeysManager: React.FC = () => {
  const router = useRouter();

  const [keys, setKeys] = useState<KeyMetadata[] | null>(null);
  const [loadError, setLoadError] = useState("");

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [created, setCreated] = useState<CreatedKey | null>(null);
  const [copied, setCopied] = useState(false);

  const [revokingId, setRevokingId] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // A 401 from any admin call means the session lapsed - send to login.
  const toLogin = useCallback(() => {
    router.push("/admin/login");
    router.refresh();
  }, [router]);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const res = await fetch("/api/admin/keys");
      if (res.status === 401) {
        toLogin();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error ?? "Could not load keys.");
        return;
      }
      setKeys(data as KeyMetadata[]);
    } catch {
      setLoadError("Network error loading keys.");
    }
  }, [toLogin]);

  useEffect(() => {
    void load();
  }, [load]);

  const create: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!userId.trim() || !name.trim()) {
      setCreateError("Both fields are required.");
      return;
    }
    setCreating(true);
    setCreateError("");
    setCopied(false);
    try {
      const res = await fetch("/api/admin/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId.trim(), name: name.trim() }),
      });
      if (res.status === 401) {
        toLogin();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error ?? "Could not create the key.");
        return;
      }
      setCreated(data as CreatedKey);
      setUserId("");
      setName("");
      await load();
    } catch {
      setCreateError("Network error creating the key.");
    } finally {
      setCreating(false);
    }
  };

  const revoke = async (key: KeyMetadata) => {
    const confirmed = window.confirm(
      `Revoke key #${key.id} (${key.user_id} - ${key.name})? This cannot be undone, and any device using it stops working.`,
    );
    if (!confirmed) return;
    setRevokingId(key.id);
    try {
      const res = await fetch(`/api/admin/keys/${key.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        toLogin();
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setLoadError(data.error ?? "Could not revoke the key.");
        return;
      }
      await load();
    } catch {
      setLoadError("Network error revoking the key.");
    } finally {
      setRevokingId(null);
    }
  };

  const copyKey = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.api_key);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard needs a secure context; the value stays selectable instead.
      setCopied(false);
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Ignore: the next session check sends us to login regardless.
    }
    toLogin();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text">
          Keys
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:text-text"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={signingOut}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:text-text disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>

      {/* Just-created key, shown exactly once */}
      {created ? (
        <div className="mt-6 rounded-xl border border-accent/40 bg-accent/5 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-accent">
            New key - {created.user_id} / {created.name}
          </p>
          <p className="mt-3 select-all break-all rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm text-text">
            {created.api_key}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-muted">
              Copy it now - it is shown once and never again. Hand it over
              securely and do not paste it anywhere shared.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => void copyKey()}
                className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setCreated(null)}
                className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition-colors hover:text-text"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Create form */}
      <form
        onSubmit={create}
        className="mt-6 rounded-xl border border-border bg-surface p-4"
        noValidate
      >
        <p className="font-display text-sm font-semibold text-text">
          Mint a new key
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="k-user" className="sr-only">
              User id
            </label>
            <input
              id="k-user"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder="user_id (e.g. demo)"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="k-name" className="sr-only">
              Key name
            </label>
            <input
              id="k-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="name (e.g. iOS Shortcut)"
              className={fieldClass}
            />
          </div>
        </div>
        {createError ? (
          <p className="mt-3 text-sm text-text" aria-live="polite">
            {createError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={creating}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2"
        >
          {creating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Creating
            </>
          ) : (
            "Create key"
          )}
        </button>
      </form>

      {/* List */}
      <div className="mt-8">
        {loadError ? <p className="text-sm text-text">{loadError}</p> : null}

        {keys === null && !loadError ? (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Loading keys
          </div>
        ) : null}

        {keys && keys.length === 0 ? (
          <p className="text-sm text-muted">No keys yet. Mint one above.</p>
        ) : null}

        {keys && keys.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {keys.map((key) => {
              const active = key.active === 1;
              return (
                <li
                  key={key.id}
                  className="flex items-center justify-between gap-4 bg-surface px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted">
                        #{key.id}
                      </span>
                      <span className="truncate font-display text-sm font-semibold text-text">
                        {key.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                          active
                            ? "bg-accent/15 text-accent"
                            : "bg-border text-muted"
                        }`}
                      >
                        {active ? "active" : "revoked"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {key.user_id} · created {formatDate(key.created_at)} ·
                      last used {formatDate(key.last_used_at)}
                    </p>
                  </div>
                  {active ? (
                    <button
                      type="button"
                      onClick={() => void revoke(key)}
                      disabled={revokingId === key.id}
                      className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:border-accent hover:text-text disabled:opacity-60"
                    >
                      {revokingId === key.id ? "Revoking" : "Revoke"}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
};

export default KeysManager;
