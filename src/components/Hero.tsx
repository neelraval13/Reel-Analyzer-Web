import React from "react";

import Eyebrow from "@/components/Eyebrow";
import LiveDemo from "@/components/LiveDemo";

const Hero: React.FC = () => (
  <section className="relative pt-12 pb-20 sm:pt-20">
    {/* ambient warm glow behind the hero */}
    <div
      aria-hidden
      className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-72 w-xl max-w-full -translate-x-1/2 opacity-25 blur-3xl"
      style={{
        background:
          "radial-gradient(50% 50% at 50% 50%, var(--color-accent), transparent 70%)",
      }}
    />
    <div className="animate-fade-up">
      <Eyebrow>Reels, read back to you</Eyebrow>
    </div>
    <h1
      className="animate-fade-up mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-text sm:text-6xl"
      style={{ animationDelay: "80ms" }}
    >
      Share a reel.
      <br />
      Read what&rsquo;s in it.
    </h1>
    <p
      className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-muted"
      style={{ animationDelay: "160ms" }}
    >
      Reel Analyzer watches an Instagram reel - the footage, the audio, the text
      on screen - and writes back a plain-language breakdown of what is actually
      in it. All from the share sheet on your phone.
    </p>
    <div className="animate-fade-up mt-12" style={{ animationDelay: "260ms" }}>
      <LiveDemo />
    </div>
  </section>
);

export default Hero;
