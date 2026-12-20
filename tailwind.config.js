/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        blueprint: {
          bg: "#0b1220",
          panel: "#0f1a2e",
          line: "#1e3a5f",
          grid: "#13233f",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(56,189,248,0.15), 0 8px 30px -10px rgba(56,189,248,0.25)",
      },
    },
  },
  plugins: [],
};
