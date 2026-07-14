import React from "react";

const SiteFooter: React.FC = () => (
  <footer className="mx-auto flex max-w-5xl items-center justify-between border-t border-border px-6 py-8">
    <span className="font-display text-sm font-semibold text-text">
      Reel Analyzer
    </span>
    <span className="font-mono text-xs text-muted">powered by Gemini</span>
  </footer>
);

export default SiteFooter;
