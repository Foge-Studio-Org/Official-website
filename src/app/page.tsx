import { Navbar } from "@/components/Navbar";
import { SiteField } from "@/components/HeroField";
import { TextWeave } from "@/components/TextWeave";
import { Contact } from "@/components/sections/Contact";
import { Crew } from "@/components/sections/Crew";
import { PolarityBand, Solutions, Work, WorkingOn } from "@/components/sections/Interactive";
import { About, Founders, Hero, LabsIntro, Methodology, Systems } from "@/components/sections/Slides";

// The 12 slides of "ASCII version.pdf", in order.
export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Systems />
        <Solutions />
        <Work />
        <PolarityBand>
          <LabsIntro />
          <Methodology />
          <WorkingOn />
        </PolarityBand>
        <Founders />
        <Crew />
      </main>
      <Contact />
      {/* Above content, blended with `difference`, so no section ground can hide them. */}
      <SiteField />
      <TextWeave />
    </>
  );
}
