import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf6f0",
          100: "#fbe8d9",
          200: "#f6cdb2",
          300: "#f0ab82",
          400: "#e88550",
          500: "#D97757",
          600: "#c4684a",
          700: "#a3523c",
          800: "#854336",
          900: "#6d392f",
        },
        surface: {
          light: "#faf9f5",
          DEFAULT: "#F5F4EF",
          dark: "#1a1a1a",
          "dark-card": "#242424",
          "dark-elevated": "#2a2a2a",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
