import type { Config } from "tailwindcss";

// Tailwind v4: design tokens live in globals.css @theme.
// This file handles content scanning and plugins only.
// Color/font/spacing tokens → see globals.css @theme block.

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  plugins: [],
};

export default config;
