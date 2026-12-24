import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090912",
        "secondary-background": "#10101B",
        card: "#191927",
        primary: "#7C3AED",
        violet: "#A78BFA",
        cyan: "#22D3EE",
        "main-text": "#F4F2FF",
        "secondary-text": "#A1A1B5",
        border: "#303044",
      },
    },
  },
  plugins: [],
};

export default config;
