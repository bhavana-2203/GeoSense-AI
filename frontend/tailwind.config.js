/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090d16", // Deep space dark background
        card: "#121b2d",       // Glassy dark slate card container
        border: "#1d2a45",     // Subtle border line color
        accent: {
          primary: "#6366f1",  // Indigo main
          secondary: "#8b5cf6",// Purple highlight
          glow: "#2563eb",     // Electric blue glow
        },
        priority: {
          low: "#10b981",      // Emerald green
          medium: "#f59e0b",   // Amber orange
          high: "#ef4444",     // Rose red
          critical: "#d946ef"  // Fuchsia critical
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(99, 102, 241, 0.25)',
        glow_success: '0 0 20px rgba(16, 185, 129, 0.25)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
      }
    },
  },
  plugins: [],
}
