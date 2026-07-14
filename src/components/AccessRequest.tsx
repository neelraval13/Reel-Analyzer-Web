import React from "react";

import Eyebrow from "@/components/Eyebrow";
import AccessRequestForm from "@/components/AccessRequestForm";

const AccessRequest: React.FC = () => (
  <section className="py-16">
    <div className="overflow-hidden rounded-2xl border border-border bg-surface p-8 sm:p-10">
      <Eyebrow>Access</Eyebrow>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text">
        Request an invite
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
        Reel Analyzer is invite-only. Tell me a bit about how you would use it
        and I will send you a key if it is a fit. Each invite issues one key,
        which you paste into the shortcut a single time.
      </p>
      <div className="mt-6 max-w-xl">
        <AccessRequestForm />
      </div>
    </div>
  </section>
);

export default AccessRequest;
