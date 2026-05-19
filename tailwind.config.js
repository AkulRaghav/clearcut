/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "sans-serif"],
        display: ["var(--font-display)", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#0f172a",
          soft: "#1e293b",
          muted: "#475569",
          faint: "#94a3b8",
        },
        surface: {
          DEFAULT: "#ffffff",
          soft: "#f8fafc",
          muted: "#f1f5f9",
          border: "#e2e8f0",
        },
        brand: {
          DEFAULT: "#1d4ed8",
          light: "#3b82f6",
          dark: "#1e3a8a",
          faint: "#eff6ff",
        },
        success: {
          DEFAULT: "#16a34a",
          light: "#22c55e",
          faint: "#f0fdf4",
        },
        warning: {
          DEFAULT: "#d97706",
          faint: "#fffbeb",
        },
        danger: {
          DEFAULT: "#dc2626",
          faint: "#fef2f2",
        },
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover":
          "0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
        dialog: "0 20px 60px -10px rgb(0 0 0 / 0.2)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease both",
        "slide-up": "slideUp 0.4s ease both",
        "slide-down": "slideDown 0.3s ease both",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        confetti: "confetti 0.6s ease both",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: "translateY(16px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        slideDown: {
          from: { opacity: 0, transform: "translateY(-8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          from: { opacity: 0, transform: "scale(0.85)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
        confetti: {
          "0%": { transform: "scale(0) rotate(-10deg)", opacity: 0 },
          "60%": { transform: "scale(1.05) rotate(2deg)", opacity: 1 },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
