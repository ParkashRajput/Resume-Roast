// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#171512",
        ink2: "#201C18",
        paper: "#F7F3EA",
        redpen: "#D62828",
        highlight: "#FFC93C",
        amber: "#C1740A",
        muted: "#8A8578",
      },
      fontFamily: {
        display: ["var(--font-poppins)", "sans-serif"],
        body: ["var(--font-poppins)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 20px 50px -12px rgba(0,0,0,0.45)",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        drawCircle: {
          "0%": { "stroke-Dashoffset": "276" },
          "100%": { "stroke-Dashoffset": "0" },
        },
      },
      animation: {
        fadeInUp: "fadeInUp 0.6s ease-out both",
        fadeIn: "fadeIn 0.5s ease-out both",
        drawCircle: "drawCircle 1s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;