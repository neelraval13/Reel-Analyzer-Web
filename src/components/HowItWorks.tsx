import React from "react";

import Eyebrow from "@/components/Eyebrow";

interface StepProps {
  n: string;
  title: string;
  mono?: string;
  children: React.ReactNode;
}

const Step: React.FC<StepProps> = ({ n, title, mono, children }) => (
  <div className="border-t border-border pt-5">
    <span className="font-mono text-sm text-accent">{n}</span>
    <h3 className="mt-2 font-display text-xl font-semibold text-text">
      {title}
    </h3>
    <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>
    {mono ? (
      <p className="mt-3 font-mono text-xs text-muted">
        <span className="rounded bg-surface px-2 py-1">{mono}</span>
      </p>
    ) : null}
  </div>
);

const HowItWorks: React.FC = () => (
  <section className="py-16">
    <Eyebrow>How it works</Eyebrow>
    <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text">
      Three taps, start to finish
    </h2>
    <div className="mt-10 grid gap-8 sm:grid-cols-3">
      <Step n="01" title="Share">
        In Instagram, tap Share on any reel and choose the Reel Analyzer
        shortcut.
      </Step>
      <Step n="02" title="Send" mono="POST /v1/analyze">
        The shortcut hands the reel&rsquo;s link to your analyzer, with your key
        attached.
      </Step>
      <Step n="03" title="Read">
        A few seconds later, the breakdown lands back on your phone, ready to
        read.
      </Step>
    </div>
  </section>
);

export default HowItWorks;
