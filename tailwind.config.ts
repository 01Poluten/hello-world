import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const c = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: c("background"), foreground: c("foreground"), surface: c("surface"),
        border: c("border"), muted: c("muted"), primary: c("primary"),
        "primary-foreground": c("primary-foreground"), destructive: c("destructive"),
      },
      borderRadius: { lg: "0.5rem", md: "0.375rem" },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [animate],
} satisfies Config;
