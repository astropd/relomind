import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#030303",
        violet: {
          DEFAULT: "#8B5CF6",
          glow: "rgba(139, 92, 246, 0.4)",
        },
        cyan: {
          DEFAULT: "#06B6D4",
          glow: "rgba(6, 182, 212, 0.4)",
        },
        emerald: {
          DEFAULT: "#10B981",
        },
        surface: {
          glass: "rgba(10, 10, 10, 0.7)",
          card: "rgba(255, 255, 255, 0.02)",
          elevated: "rgba(8, 8, 8, 0.8)",
        },
      },
      fontFamily: {
        serif: ["Instrument Serif", "serif"],
        sans: ["Inter", "sans-serif"],
      },
      transitionTimingFunction: {
        synapse: "cubic-bezier(0.23, 1, 0.32, 1)",
      },
      animation: {
        "text-shimmer": "text-shimmer 2.5s ease-out infinite alternate",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        "text-shimmer": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-20px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
