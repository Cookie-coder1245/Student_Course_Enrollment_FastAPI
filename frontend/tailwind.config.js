/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F5F3EC",
        card: "#FFFFFC",
        ink: "#1E2A2E",
        muted: "#726B5E",
        line: "#E3DDCC",
        ledger: {
          50: "#EAF2ED",
          100: "#CFE3D6",
          300: "#7CAE95",
          500: "#2F6F54",
          600: "#245840",
          700: "#1A4230",
        },
        gold: {
          100: "#F1E4BE",
          300: "#DDBD6B",
          500: "#C0973A",
          600: "#9C7A2C",
        },
        rust: {
          500: "#AD4B41",
          600: "#8E3A32",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(30, 42, 46, 0.06), 0 1px 12px rgba(30, 42, 46, 0.05)",
        lift: "0 8px 24px rgba(30, 42, 46, 0.10)",
      },
      borderRadius: {
        card: "10px",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
    },
  },
  plugins: [],
}

