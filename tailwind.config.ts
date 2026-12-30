import type { Config } from "tailwindcss";

const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: color("bg"),
        surface: { DEFAULT: color("surface"), 2: color("surface-2") },
        text: color("text"),
        muted: color("muted"),
        line: color("line"),
        link: color("link"),
        action: { DEFAULT: color("action"), on: color("on-action") },
        accent: color("accent"),
        gold: color("gold"),
        teal: color("teal"),
        aqua: color("aqua"),
        night: { DEFAULT: color("night"), on: color("on-night") },
      },
      fontFamily: {
        sans: ["var(--font-sans-rupee)", "var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display-rupee)", "var(--font-display)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["var(--text-display)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
        lead: ["var(--text-lead)", { lineHeight: "1.55" }],
      },
      spacing: { section: "var(--section-y)", gutter: "var(--gutter)", header: "var(--header-h)" },
      borderRadius: { sm: "var(--radius-sm)", md: "var(--radius-md)", lg: "var(--radius-lg)" },
      transitionTimingFunction: { out: "var(--ease-out)", "in-out": "var(--ease-in-out)" },
      transitionDuration: { fast: "var(--dur-fast)", base: "var(--dur-base)" },
    },
  },
  plugins: [],
} satisfies Config;
