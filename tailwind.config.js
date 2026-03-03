/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:      "#07060f",
        surface: "#0f0d1e",
        card:    "#141228",
        border:  "#1e1b3a",
        accent:  "#8b5cf6",
        pink:    "#ec4899",
        muted:   "#6b7280",
      },
      fontFamily: {
        sans: ["Sora", "sans-serif"],
        display: ["Clash Display", "sans-serif"],
      },
    },
  },
  plugins: [],
};
