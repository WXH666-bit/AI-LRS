import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#09080a",
          900: "#131215",
          800: "#1b191d",
          700: "#242228",
          600: "#37333c",
        },
        bone: "#fff8e8",
        smoke: "#bbb6bc",
        gold: "#ffcf26",
        cinnabar: "#f01736",
        sage: "#45e4c1",
        night: {
          950: "#09080a",
          900: "#131215",
          800: "#1b191d",
          700: "#242228",
          600: "#37333c",
        },
        moon: "#fff8e8",
        blood: "#f01736",
        wolf: "#9b78c5",
      },
    },
  },
  plugins: [],
} satisfies Config;
