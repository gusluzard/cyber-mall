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
        "on-primary": "#ffffff",
        "on-surface-variant": "#45464d",
        "inverse-on-surface": "#eff1f3",
        "tertiary-fixed": "#fcdeb5",
        "on-secondary-fixed-variant": "#3a485c",
        "surface-container-lowest": "#ffffff",
        "secondary": "#515f74",
        "error": "#ba1a1a",
        "on-primary-fixed-variant": "#3f465c",
        "secondary-fixed": "#d5e3fd",
        "surface-container": "#eceef0",
        "surface": "#f7f9fb",
        "primary": "#000000",
        "primary-fixed": "#dae2fd",
        "surface-container-highest": "#e0e3e5",
        "on-tertiary": "#ffffff",
        "on-background": "#191c1e",
        "on-error": "#ffffff",
        "surface-variant": "#e0e3e5",
        "inverse-surface": "#2d3133",
        "on-primary-container": "#7c839b",
        "on-tertiary-container": "#98805d",
        "surface-dim": "#d8dadc",
        "on-secondary": "#ffffff",
        "secondary-fixed-dim": "#b9c7e0",
        "on-secondary-fixed": "#0d1c2f",
        "background": "#f7f9fb",
        "inverse-primary": "#bec6e0",
        "surface-container-low": "#f2f4f6",
        "tertiary-container": "#271901",
        "tertiary-fixed-dim": "#dec29a",
        "surface-container-high": "#e6e8ea",
        "surface-bright": "#f7f9fb",
        "secondary-container": "#d5e3fd",
        "on-primary-fixed": "#131b2e",
        "primary-fixed-dim": "#bec6e0",
        "on-secondary-container": "#57657b",
        "on-error-container": "#93000a",
        "outline": "#76777d",
        "error-container": "#ffdad6",
        "on-tertiary-fixed": "#271901",
        "surface-tint": "#565e74",
        "on-tertiary-fixed-variant": "#574425",
        "outline-variant": "#c6c6cd",
        "tertiary": "#000000",
        "primary-container": "#131b2e",
        "on-surface": "#191c1e"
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
