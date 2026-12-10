---
name: CyberFlow Design System
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#45464d'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#515f74'
  on-secondary: '#ffffff'
  secondary-container: '#d5e3fd'
  on-secondary-container: '#57657b'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#271901'
  on-tertiary-container: '#98805d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d5e3fd'
  secondary-fixed-dim: '#b9c7e0'
  on-secondary-fixed: '#0d1c2f'
  on-secondary-fixed-variant: '#3a485c'
  tertiary-fixed: '#fcdeb5'
  tertiary-fixed-dim: '#dec29a'
  on-tertiary-fixed: '#271901'
  on-tertiary-fixed-variant: '#574425'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: '0'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  metrics-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  gutter: 24px
  margin: 32px
---

## Brand & Style
The design system is anchored in **Minimalism** with a high-contrast SaaS aesthetic, specifically tailored for the high-intensity environment of cybercafe management. The brand personality is efficient, trustworthy, and precise. It aims to reduce cognitive load for operators managing dozens of simultaneous sessions by using generous whitespace, crisp typography, and a structured layout. 

The visual language avoids unnecessary decoration, focusing instead on functional clarity. Depth is created through subtle layering rather than heavy textures, ensuring the UI feels lightweight and modern.

## Colors
The palette is built on a foundation of Deep Slate and Navy to convey professional stability.
- **Primary (#0F172A):** Used for core navigation, primary buttons, and high-level headings.
- **Secondary (#334155):** Used for sub-navigation, icons, and secondary text.
- **Background (#F8FAFC):** A crisp, slightly cool white to reduce eye strain during long shifts.
- **Status Colors:** These are high-saturation tokens designed for instant recognition:
    - **Emerald (Active):** Denotes available machines or active user sessions.
    - **Amber (Occupied):** Indicates a machine is currently in use or billing.
    - **Rose (Disabled):** Signals offline hardware, maintenance requirements, or expired sessions.

## Typography
This design system utilizes **Inter** across all levels to ensure maximum legibility and a systematic, utilitarian feel. 
- **Headlines:** Use tighter letter spacing and heavier weights to create a strong visual anchor.
- **Body:** Standardized at 16px for optimal readability of logs and user data.
- **Labels:** Small labels use increased tracking (0.05em) and uppercase styling to differentiate metadata from body content.
- **Metrics:** A specialized "metrics-lg" style is provided for billing amounts and countdown timers to ensure they are the most prominent elements on the dashboard.

## Layout & Spacing
The layout follows a **Fluid Grid** model with a 12-column structure for desktop management dashboards. 
- **Rhythm:** A 4px base unit governs all spatial relationships.
- **Margins & Gutters:** Use a 24px gutter to keep dense machine-grid views breathable. Page margins are set to 32px to frame the content.
- **Mobile Reflow:** On mobile devices, the 12-column grid collapses to a 1-column stack. Status cards should occupy the full width of the viewport minus horizontal margins.
- **Density:** Provide a "Compact" mode for the machine grid where vertical spacing (padding) is reduced by 50% for high-volume cafes.

## Elevation & Depth
This design system uses **Tonal Layers** combined with **Low-contrast outlines** to define hierarchy. 
- **Level 0 (Background):** The default canvas color (#F8FAFC).
- **Level 1 (Cards/Containers):** Pure white surface with a 1px border (#E2E8F0). This is the primary container for machine status and billing data.
- **Level 2 (Hover/Active):** A very soft ambient shadow (0px 4px 12px rgba(15, 23, 42, 0.05)) is applied when a user interacts with a card.
- **Level 3 (Modals/Popovers):** Higher elevation with a more pronounced shadow to pull the element forward from the management grid.

## Shapes
The shape language is modern and approachable, utilizing a **Rounded** (0.5rem) base. 
- **Standard Elements:** Buttons, input fields, and small cards use 0.5rem (8px).
- **Large Containers:** Large dashboard cards and modal windows use `rounded-xl` (1.5rem / 24px) to soften the professional aesthetic.
- **Status Indicators:** Machine status dots and session "pills" use a full radius (pill-shaped) to distinguish them from structural UI elements.

## Components
- **Buttons:** Primary buttons use the Navy (#0F172A) background with white text. Secondary buttons use a thin border and the Slate text color.
- **Status Chips:** High-contrast pills using the status colors. "Available" chips use an emerald background at 10% opacity with emerald-700 text.
- **Machine Cards:** The core component. Must display Machine ID (Headline-md), Status Chip, and a Billing Metric (Metrics-lg) showing either "Time Remaining" or "Current Cost."
- **Input Fields:** Minimalist style with a 1px border. Focus state uses a 2px Navy border; no glow or outer shadow.
- **Billing Metrics:** Displayed in a dedicated sidebar or top-bar; values should be bolded with tabular figures to prevent horizontal jumping when numbers change.
- **Lists:** Session logs use zebra-striping with the neutral background color for readability in long-form data tables.