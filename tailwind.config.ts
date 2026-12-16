import type { Config } from "tailwindcss";

// Colors resolve to src/styles/tokens.css. `ink`/`ground` follow the section's polarity.
export default {
  theme: {
    extend: {
      colors: {
        void: "var(--void)",
        volt: "var(--volt)",
        surface: "var(--surface)",
        ground: "var(--ground)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        "ink-faint": "var(--ink-faint)",
      },
      fontFamily: {
        display: ['"Clash Display"', "var(--font-satoshi)", "sans-serif"],
        sans: ["var(--font-satoshi)", "system-ui", "sans-serif"],
        mono: ["var(--font-jb)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // Deck scale at 1440: 15 / 18 / 36 / 42 / 81 / 92, fluid between mobile and wide screens.
        small: ["clamp(12px, 1.02vw, 15px)", { lineHeight: "1.5" }],
        nav: ["clamp(15px, 1.23vw, 18px)", { lineHeight: "1.2" }],
        statement: ["clamp(19px, 2.5vw, 44px)", { lineHeight: "1.38" }],
        list: ["clamp(22px, 2.94vw, 52px)", { lineHeight: "1.3" }],
        h2: ["clamp(42px, 5.65vw, 104px)", { lineHeight: "1", letterSpacing: "-0.02em" }],
        hero: ["clamp(56px, 6.4vw, 120px)", { lineHeight: "1", letterSpacing: "-0.02em" }],
      },
    },
  },
} satisfies Config;
