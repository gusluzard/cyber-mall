/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      "colors": {
        "primary": "#126b68",
        "on-primary": "#ffffff",
        "primary-container": "#d8eeea",
        "on-primary-container": "#144643",
        "primary-fixed": "#d8eeea",
        "primary-fixed-dim": "#a7d6ce",
        "inverse-primary": "#a7d6ce",
        "secondary": "#586d70",
        "on-secondary": "#ffffff",
        "secondary-container": "#dfe9e7",
        "on-secondary-container": "#44585a",
        "secondary-fixed": "#dfe9e7",
        "secondary-fixed-dim": "#c4d7d2",
        "on-secondary-fixed": "#243a3c",
        "on-secondary-fixed-variant": "#44585a",
        "tertiary": "#b86a2d",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#f5e5d3",
        "on-tertiary-container": "#68401f",
        "tertiary-fixed": "#f5e5d3",
        "tertiary-fixed-dim": "#e7c49d",
        "on-tertiary-fixed": "#402811",
        "on-tertiary-fixed-variant": "#68401f",
        "error": "#b5473c",
        "on-error": "#ffffff",
        "error-container": "#fae3e0",
        "on-error-container": "#7d2922",
        "background": "#f5f7f5",
        "on-background": "#243333",
        "surface": "#f5f7f5",
        "on-surface": "#243333",
        "surface-variant": "#d4e0da",
        "on-surface-variant": "#596a68",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#eef2f0",
        "surface-container": "#e7eeea",
        "surface-container-high": "#dee7e2",
        "surface-container-highest": "#d4e0da",
        "surface-dim": "#e1e8e4",
        "surface-bright": "#ffffff",
        "surface-tint": "#126b68",
        "inverse-surface": "#243333",
        "inverse-on-surface": "#edf3ef",
        "outline": "#83928e",
        "outline-variant": "#d4deda"
      },
      "borderRadius": {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      "spacing": {
        "lg": "24px",
        "2xl": "48px",
        "base": "4px",
        "gutter": "24px",
        "sm": "8px",
        "xs": "4px",
        "margin": "32px",
        "3xl": "64px",
        "md": "16px",
        "xl": "32px"
      },
      "fontFamily": {
        "label-sm": ["Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "metrics-lg": ["Inter", "sans-serif"],
        "headline-lg": ["Inter", "sans-serif"],
        "headline-md": ["Inter", "sans-serif"],
        "label-md": ["Inter", "sans-serif"]
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries')
  ],
}
