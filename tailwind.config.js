/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#fff8ed",
          100: "#ffefd1",
          200: "#ffdb99",
          300: "#ffc05c",
          400: "#ff9f22",
          500: "#e07b00",
          600: "#c46200",
          700: "#9e4b00",
          800: "#7e3b03",
          900: "#6a3209",
        },
        surface: {
          DEFAULT: "#0f0f14",
          1: "#161620",
          2: "#1e1e2a",
          3: "#252534",
        },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #e07b00 0%, #ffb347 50%, #e07b00 100%)",
        "dark-gradient": "linear-gradient(180deg, #0f0f14 0%, #1a1a24 100%)",
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(224,123,0,0.2), 0 4px 24px rgba(224,123,0,0.12)",
        "gold-lg": "0 0 0 1px rgba(224,123,0,0.3), 0 8px 40px rgba(224,123,0,0.2)",
        glass: "0 1px 0 rgba(255,255,255,0.06) inset, 0 4px 24px rgba(0,0,0,0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "pulse-gold": "pulseGold 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(16px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        pulseGold: { "0%,100%": { boxShadow: "0 0 0 0 rgba(224,123,0,0.4)" }, "50%": { boxShadow: "0 0 0 8px rgba(224,123,0,0)" } },
        shimmer: { from: { backgroundPosition: "-200% 0" }, to: { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};
