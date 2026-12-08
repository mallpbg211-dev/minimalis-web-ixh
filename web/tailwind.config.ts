import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#17365D",
        brand: {
          blue: "#3978B9",
          light: "#EAF1F8",
        },
        slate: {
          ink: "#334155",
          muted: "#475569",
        },
        paper: {
          DEFAULT: "#FAF8F5",
          warm: "#F4F1EA",
        },
        rule: "#D6E0EC",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        garamond: ["var(--font-garamond)", "Georgia", "Times New Roman", "serif"],
        newsreader: ["var(--font-newsreader)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        editorial: "72rem",
        prose: "42rem",
      },
    },
  },
  plugins: [],
};

export default config;
