export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#D4AF37",
          light: "#F5E6A3",
          dark: "#8B6F1F",
        },
        ink: {
          900: "#07070A",
          800: "#0C0C11",
          700: "#12121A",
          600: "#1A1A25",
        },
      },
      fontFamily: {
        display: ["Cinzel", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 28px rgba(212,175,55,0.28)",
      },
    },
  },
  plugins: [],
};
