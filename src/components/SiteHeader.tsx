import React from "react";

const SiteHeader: React.FC = () => (
  <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
    <span className="font-display text-lg font-semibold tracking-tight text-text">
      Reel Analyzer
    </span>
    <span className="font-mono text-xs text-muted">invite-only · iOS</span>
  </header>
);

export default SiteHeader;
