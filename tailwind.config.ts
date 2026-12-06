import type { Config } from "tailwindcss";
import hero from "./src/utils/hero";
import tailwindcssMotion from "tailwindcss-motion";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      animation: {
        shine: "shine 3s linear infinite",
      },
      fontFamily: {
        poppins: ["var(--font-poppins)"],
      },
      keyframes: {
        shine: {
          "0%": { backgroundPosition: "100%" },
          "100%": { backgroundPosition: "-100%" },
        },
      },
    },
  },
  plugins: [hero, tailwindcssMotion],
};

export default config;
