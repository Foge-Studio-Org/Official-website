import { FluidAsciiCanvas } from "@/components/FluidAsciiCanvas";
import { HeroField } from "@/components/HeroField";
import { ABOUT, FOUNDERS, LABS, METHOD, SYSTEMS } from "@/content";
import { FrostStatement } from "./FrostStatement";
import { h2, slide, statement } from "./styles";

// Slides 1–2
export function Hero() {
  return (
    <section id="home" className="relative grid min-h-svh place-items-center overflow-hidden px-4">
      <HeroField />
      <h1 className="relative z-10 text-center font-display text-hero font-normal">Foge Studio</h1>
    </section>
  );
}

// Slide 3: statement left, bolt right
export function About() {
  return (
    <section id="about" className={`${slide} grid content-start gap-10 lg:grid-cols-[66fr_34fr] lg:gap-0`}>
      <div>
        <h2 className={`${h2} mb-[2.2vw]`}>ABOUT US</h2>
        <FrostStatement text={ABOUT} />
      </div>
      <div className="aspect-[193/260] w-[min(78vw,420px)] justify-self-center lg:mt-[-1vw] lg:w-full lg:max-w-none">
        <FluidAsciiCanvas mask="bolt" fontSize={10} label="The Foge bolt, drawn in flowing fogestudio characters" />
      </div>
    </section>
  );
}

// Slide 4: globe bleeding off the left edge, heading centred, statement right-aligned
export function Systems() {
  return (
    <section id="systems" className={`${slide} overflow-hidden`}>
      <h2 className={`${h2} mb-[2.4vw] text-center lg:pl-[8vw]`}>Foge Systems</h2>
      <div className="grid items-start gap-10 lg:grid-cols-[34fr_66fr]">
        <div className="order-2 aspect-[241/260] w-[min(86vw,460px)] max-lg:justify-self-center lg:order-1 lg:-ml-[8.3vw] lg:w-[40vw]">
          <FluidAsciiCanvas mask="globe" fontSize={10} label="A globe drawn in flowing fogestudio characters" />
        </div>
        <p className={`${statement} order-1 lg:order-2 lg:pr-[4.4vw] lg:text-right`}>{SYSTEMS}</p>
      </div>
    </section>
  );
}

// Slide 7: centred heading, statement left, dark knot right (inside the lime band)
export function LabsIntro() {
  return (
    <section id="labs" className={`${slide} grid content-start gap-10 lg:grid-cols-[62fr_38fr] lg:gap-0`}>
      <div>
        <h2 className={`${h2} mb-[3vw] lg:pl-[25vw]`}>Foge Labs</h2>
        <p className={statement}>{LABS}</p>
      </div>
      <div className="aspect-[255/260] w-[min(84vw,460px)] justify-self-center lg:w-full">
        <FluidAsciiCanvas mask="knot" fontSize={10} label="A three-cube knot drawn in flowing fogestudio characters" />
      </div>
    </section>
  );
}

// Slide 8: the one real sequence, so it is numbered
export function Methodology() {
  return (
    <section id="methodology" className={`${slide} grid content-start gap-10 lg:grid-cols-[62fr_38fr] lg:gap-0`}>
      <div>
        <h2 className={`${h2} mb-[3.5vw]`}>Research Methodology</h2>
        <ol className="space-y-[1.6vw] pl-[1.4vw]">
          {METHOD.map((m, i) => (
            <li key={m.name} className="grid grid-cols-[2.4em_1fr] gap-x-[0.4em] text-statement">
              <span className="tabular-nums text-ink-soft">0{i + 1}</span>
              <div>
                <p className={statement}>{m.name}</p>
                <p className="mt-1 max-w-[40em] text-small text-ink-soft">{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      {/* Artwork from assets/methodology.html, drawn in the band's ink rather than the export's greens. */}
      <div className="aspect-[260/163] w-[min(92vw,560px)] self-center justify-self-center lg:w-full lg:max-w-none">
        <FluidAsciiCanvas mask="method" fontSize={10} label="A sweeping form drawn in flowing fogestudio characters" />
      </div>
    </section>
  );
}

// Slide 10: portrait frame centred, names flanking it, note beneath
export function Founders() {
  const [a, b] = FOUNDERS.people;
  return (
    <section id="founders" className={slide}>
      <h2 className={`${h2} mb-[3vw]`}>Founders&apos; Note</h2>
      <div className="mx-auto grid max-w-[1000px] grid-cols-2 items-start gap-x-[2vw] gap-y-4 sm:grid-cols-[1fr_auto_1fr]">
        <div className="text-left sm:pt-[16%] sm:text-right">
          <p className="text-nav font-medium">{a.name}</p>
          <p className="text-small text-ink-soft">{a.role}</p>
        </div>
        {/* Monogram plate until the founders' portrait is supplied (deck slide 10 uses a duotone photo). */}
        <div className="col-span-2 row-start-1 grid aspect-[404/520] w-[min(70vw,404px)] place-items-center justify-self-center border-2 border-ink-faint sm:col-span-1 sm:col-start-2 sm:w-[min(46vw,404px)]">
          <span aria-hidden className="text-center font-display text-[clamp(56px,9vw,132px)] leading-[0.95] text-ink-faint">KD<br />KV</span>
        </div>
        <div className="text-right sm:pt-[95%] sm:text-left">
          <p className="text-nav font-medium">{b.name}</p>
          <p className="text-small text-ink-soft">{b.role}</p>
        </div>
      </div>
      <p className="mx-auto mt-[2.5vw] max-w-[36em] text-center text-small uppercase leading-relaxed">{FOUNDERS.note}</p>
    </section>
  );
}
