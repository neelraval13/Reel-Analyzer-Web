import React from "react";

import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import WhatItReads from "@/components/WhatItReads";
import AccessRequest from "@/components/AccessRequest";

const HomePage: React.FC = () => (
  <div className="min-h-screen overflow-x-hidden">
    <SiteHeader />
    <main className="mx-auto max-w-5xl px-6">
      <Hero />
      <HowItWorks />
      <WhatItReads />
      <AccessRequest />
    </main>
    <SiteFooter />
  </div>
);

export default HomePage;
