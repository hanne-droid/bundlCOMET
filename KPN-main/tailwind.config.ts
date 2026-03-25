import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "kpn-green": "#00A800",
        "kpn-green-dark": "#008800",
        "kpn-green-light": "#e8f9e8",
      },
      fontFamily: {
        sans: ["KPN", "system-ui", "sans-serif"],
        extended: ["KPN Extended", "KPN", "system-ui", "sans-serif"],
      },
      borderRadius: {
        kpn: "6px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
