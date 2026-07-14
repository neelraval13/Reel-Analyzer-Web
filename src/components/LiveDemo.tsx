"use client";

import React, { useState } from "react";
import { ArrowRight, Loader2, Play, Sparkles } from "lucide-react";

const SAMPLE_REEL = "https://www.instagram.com/reel/DZNQuUKhmjH/";

type Status = "idle" | "loading" | "done" | "error";

interface DemoResult {
  analysis: string;
  cached: boolean;
  durationSeconds: number;
}

const LiveDemo: React.FC = () => {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<DemoResult | null>(null);
  const [error, setError] = useState("");

  const analyze = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setStatus("error");
      setError("Paste an Instagram reel link to try it.");
      return;
    }
    setStatus("loading");
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/demo/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Could not analyze that reel.");
        return;
      }
      setResult(data as DemoResult);
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (event.key === "Enter") analyze();
  };

  return (
    <div className="flex flex-col items-stretch gap-6 md:flex-row md:gap-5">
      {/* Input side - the reel you point at it */}
      <div className="relative w-full md:w-64 md:shrink-0">
        <div
          aria-hidden
          className="absolute -inset-3 -z-10 rounded-3xl opacity-40 blur-2xl"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 30%, var(--color-cool), transparent 70%)",
          }}
        />
        <div className="flex h-full flex-col rounded-xl border border-border bg-linear-to-b from-surface-2 to-bg p-4">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-bg/60">
              <Play
                className="h-3 w-3 translate-x-px fill-accent text-accent"
                aria-hidden
              />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              Reel link
            </span>
          </div>

          <label htmlFor="demo-url" className="sr-only">
            Instagram reel link
          </label>
          <input
            id="demo-url"
            type="url"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="instagram.com/reel/…"
            className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-base text-text placeholder:text-muted/60 focus:border-accent focus:outline-none sm:text-sm"
          />

          <button
            type="button"
            onClick={() => setUrl(SAMPLE_REEL)}
            className="mt-2 self-start font-mono text-xs text-muted underline-offset-2 hover:text-text hover:underline"
          >
            or try a sample reel
          </button>

          <button
            type="button"
            onClick={analyze}
            disabled={status === "loading"}
            className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Analyzing
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden />
                Analyze
              </>
            )}
          </button>
        </div>
      </div>

      <ArrowRight
        className="hidden h-6 w-6 self-center text-accent md:block"
        aria-hidden
      />

      {/* Output side - the reading that comes back */}
      <div className="relative min-h-48 flex-1 overflow-hidden rounded-xl border border-border bg-surface">
        <div aria-hidden className="h-0.5 w-full bg-accent/70" />
        <div
          className="p-6"
          aria-live="polite"
          aria-busy={status === "loading"}
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              Analysis
            </span>
          </div>

          {status === "idle" ? (
            <p className="text-sm leading-relaxed text-muted">
              Paste a reel link and hit Analyze. The breakdown shows up here,
              the same one the shortcut returns to your phone.
            </p>
          ) : null}

          {status === "loading" ? (
            <p className="text-sm leading-relaxed text-muted">
              Watching the reel - footage, audio, and on-screen text. This takes
              a few seconds.
            </p>
          ) : null}

          {status === "error" ? (
            <p className="text-sm leading-relaxed text-text">{error}</p>
          ) : null}

          {status === "done" && result ? (
            <>
              <p className="text-[0.95rem] italic leading-relaxed text-text/90">
                {result.analysis}
              </p>
              <p className="mt-4 font-mono text-[11px] text-muted">
                {result.cached
                  ? "cached · instant"
                  : `generated in ${result.durationSeconds.toFixed(1)}s`}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default LiveDemo;
