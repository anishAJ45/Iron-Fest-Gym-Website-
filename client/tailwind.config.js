/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Bebas Neue", "Impact", "sans-serif"],
      },
      colors: {
        // ── New Brand Palette ──
        brand: {
          950: "#101010", // Deep Crimson — deepest bg
          900: "#181818", // near-black surface
          800: "#222222", // card bg
          700: "#2A2A2A", // Rich Crimson — elevated card
          600: "#363636", // border / divider
          500: "#484848", // subtle border
        },
        amber: {
          accent:  "#E8A020", // Soft Vermilion — primary CTA
          hover:   "#F5B030", // slightly brighter hover
          pale:    "#F5D080", // Pale Orange — secondary accent
          icy:     "#FFF8E8", // Icy Orange — text / light
          dark:    "#7A4A05", // deep amber for dark text on amber bg
          subtle:  "rgba(232,160,32,0.12)",
        },
        // keep charcoal aliases for any leftover references
        charcoal: {
          950: "#101010",
          900: "#181818",
          850: "#202020",
          800: "#2A2A2A",
          750: "#333333",
          700: "#3D3D3D",
          600: "#484848",
          500: "#555555",
        },
      },
      animation: {
        "scroll-left": "scrollLeft 40s linear infinite",
        "fade-in-up": "fadeInUp 0.8s ease forwards",
        "slide-in": "slideIn 0.6s ease forwards",
        pulse_slow: "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        scrollLeft: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeInUp: {
          "0%":   { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%":   { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};
