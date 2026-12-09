import type { Config } from "tailwindcss";

// Unbranded theme: grayscale + one accent color. No brand assets.
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // single accent color, easy to re-theme for the client
        accent: {
          DEFAULT: "#4f46e5",
          fg: "#ffffff",
          muted: "#eef2ff",
        },
      },
      borderRadius: { xl: "0.9rem", "2xl": "1.1rem" },
    },
  },
  plugins: [],
};
export default config;
