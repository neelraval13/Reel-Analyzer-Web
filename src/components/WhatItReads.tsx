import React from "react";
import { Eye, Music, Sparkles, Type } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import Eyebrow from "@/components/Eyebrow";

interface SeesItemProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

const SeesItem: React.FC<SeesItemProps> = ({ icon: Icon, title, children }) => (
  <div className="rounded-xl border border-border bg-surface p-5">
    <Icon className="h-5 w-5 text-accent" aria-hidden />
    <h3 className="mt-3 font-display text-lg font-semibold text-text">
      {title}
    </h3>
    <p className="mt-1.5 text-sm leading-relaxed text-muted">{children}</p>
  </div>
);

const WhatItReads: React.FC = () => (
  <section className="py-16">
    <Eyebrow>What it reads</Eyebrow>
    <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold tracking-tight text-text">
      It watches the video, frame by frame
    </h2>
    <div className="mt-10 grid gap-4 sm:grid-cols-2">
      <SeesItem icon={Eye} title="Visuals">
        Subjects, setting, and what is happening on screen, frame to frame.
      </SeesItem>
      <SeesItem icon={Music} title="Audio">
        Music, speech, and lyrics, including the language and the mood they set.
      </SeesItem>
      <SeesItem icon={Type} title="On-screen text">
        Titles, overlays, and any text that appears on screen in the video
        itself.
      </SeesItem>
      <SeesItem icon={Sparkles} title="Intent">
        The themes and the point of the reel, not just a list of objects.
      </SeesItem>
    </div>
  </section>
);

export default WhatItReads;
