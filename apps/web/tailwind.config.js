/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Facturis app palette — LIGHT theme (the marketing landing stays dark).
        // Token names are semantic: `ink` = surfaces, `fg` = text, `hair` = borders.
        ink: {
          DEFAULT: "#F6F7FB", // page background
          1: "#FFFFFF", // cards / panels
          2: "#F1F3F8", // subtle raised / hover
          3: "#E9ECF4", // deeper raised
        },
        hair: "rgba(18,22,45,0.08)",
        hair2: "rgba(18,22,45,0.14)",
        fg: {
          DEFAULT: "#1A1D29", // primary text
          muted: "#5A6178",
          faint: "#8A90A6",
        },
        brand: {
          DEFAULT: "#7C6BFF",
          2: "#5B49D6", // darker violet — accents/links/active on white
        },
        gold: "#B7791F",
        good: "#12A150",
        warn: "#B45309",
        bad: "#DC2626",
      },
      fontFamily: {
        serif: [
          '"Iowan Old Style"',
          '"Palatino Linotype"',
          "Palatino",
          '"Book Antiqua"',
          "Georgia",
          "serif",
        ],
        sans: [
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: [
          '"SF Mono"',
          '"Cascadia Code"',
          '"JetBrains Mono"',
          "Consolas",
          "ui-monospace",
          "monospace",
        ],
      },
      boxShadow: {
        glow: "0 10px 26px -12px rgba(124,107,255,0.45)",
        card: "0 18px 44px -26px rgba(20,24,50,0.22)",
      },
    },
  },
  plugins: [],
};
