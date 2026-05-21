/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      colors: {
        navy: { DEFAULT: "#0a2540", light: "#0f3460", dark: "#061a2e" },
        teal: { DEFAULT: "#008891", light: "#00b4a0", dark: "#006d75", faint: "rgba(0,136,145,0.08)" },
        cream: { DEFAULT: "#f4f1de", dark: "#e8e4cc" },
        ink: {
          DEFAULT: "var(--ink)",
          soft: "var(--ink-soft)",
          muted: "var(--ink-muted)",
          faint: "var(--ink-faint)",
        },
        surface: {
          DEFAULT: "var(--surface)",
          soft: "var(--surface-soft)",
          muted: "var(--surface-muted)",
          border: "var(--surface-border)",
        },
        brand: {
          DEFAULT: "var(--brand)",
          light: "var(--brand-light)",
          dark: "var(--brand-dark)",
          faint: "var(--brand-faint)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          faint: "var(--accent-faint)",
        },
        success: { DEFAULT: "#10b981", faint: "var(--success-faint)" },
        warning: { DEFAULT: "#f59e0b", faint: "var(--warning-faint)" },
        danger: { DEFAULT: "#ef4444", faint: "var(--danger-faint)" },
      },
      borderRadius: { xl: "12px", "2xl": "16px", "3xl": "20px" },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        glow: "var(--shadow-glow)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease both",
        "slide-up": "slideUp 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
        float: "float 5s ease-in-out infinite",
        glow: "glow 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { from: { opacity: "0", transform: "scale(0.95)" }, to: { opacity: "1", transform: "scale(1)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        glow: { "0%,100%": { opacity: "0.5" }, "50%": { opacity: "1" } },
      },
    },
  },
  plugins: [],
};
