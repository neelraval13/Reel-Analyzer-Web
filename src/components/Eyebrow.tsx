import React from "react";

interface EyebrowProps {
  children: React.ReactNode;
}

const Eyebrow: React.FC<EyebrowProps> = ({ children }) => (
  <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
    {children}
  </p>
);

export default Eyebrow;
