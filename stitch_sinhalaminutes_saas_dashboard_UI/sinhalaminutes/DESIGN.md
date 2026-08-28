---
name: SinhalaMinutes
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3d4947'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#595c5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#727577'
  on-tertiary-container: '#fbfdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Noto Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.8'
  body-md:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1440px
  gutter: 24px
  sidebar-width: 280px
  card-padding: 24px
---

## Brand & Style

The design system is rooted in **Minimalism** and **Modern Corporate** aesthetics, specifically tailored for a high-utility SaaS environment. The personality is efficient, precise, and unobtrusive, ensuring that the focus remains on the transcribed content rather than the interface itself.

The visual narrative uses heavy whitespace to reduce cognitive load during long reading sessions. It avoids unnecessary decoration, opting for functional clarity. The emotional response should be one of "quiet productivity"—a tool that feels reliable enough for government or legal work, yet modern enough for fast-paced tech startups.

## Colors

The palette centers on **Teal** as the primary action color to evoke a sense of calm and technical precision. **Deep Navy** is reserved for primary typography and high-contrast UI elements to ground the design in professional authority.

- **Primary (Teal):** Used for main actions, active states, and focus indicators.
- **Surface (Neutral):** A range of soft grays and off-whites are used to define regions without the harshness of pure white, providing a "paper-like" quality for transcription reading.
- **Semantic Colors:** Distinct shades for "Ready" (Green), "Processing" (Blue), and "Pending" (Amber) provide instant status recognition at a glance in the dashboard view.

## Typography

The typography system is designed for bilingual excellence. **Hanken Grotesk** provides a sharp, contemporary feel for headlines and English UI elements. For the core content, **Noto Sans** is utilized to ensure seamless rendering of Sinhala Unicode script alongside English text.

A generous **1.6x to 1.8x line-height** is enforced for body text to accommodate the vertical stack of Sinhala characters (vowel signs and modifiers) without clipping or crowding. Monospaced accents are used for timestamps and metadata to provide a technical "log" feel to transcription data.

## Layout & Spacing

This design system employs a **Fixed-Fluid Hybrid** grid. The main dashboard uses a fixed-width sidebar for navigation, while the content area expands to a maximum width of 1440px to prevent line lengths from becoming illegible on ultra-wide monitors.

A strict **8px base unit** governs all spatial relationships. 
- **Desktop:** 12-column grid with 24px gutters.
- **Tablet:** 6-column grid with 16px gutters; sidebar collapses into a hamburger menu or icon rail.
- **Mobile:** Single column with 16px side margins. 

Transcript views utilize a centered "Focus Mode" layout with 64px vertical spacing between distinct speaker blocks to maximize readability.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and extremely **Ambient Shadows**. 

The base background is a very light gray (`#F8FAFC`). Primary containers (like the transcript editor or meeting cards) are pure white with a 1px border (`#E2E8F0`) and a soft, diffused shadow (10% opacity, 12px blur, 4px Y-offset). This "elevated flat" approach makes elements feel like physical sheets of paper resting on a desk, reinforcing the tool's purpose as a document processor.

## Shapes

The shape language uses **Rounded (Option 2)** geometry to soften the professional tone and make the tool feel approachable. 

- **Cards and Modals:** 16px (`rounded-xl`) corner radius.
- **Buttons and Inputs:** 8px (`rounded-md`) corner radius.
- **Status Badges:** Fully pill-shaped to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Solid Teal background with white text. High-contrast, bold weight.
- **Secondary:** Transparent background with a 1px Deep Navy border.
- **Ghost:** No border or background; Teal text. Used for secondary actions within lists.

### Cards
Cards must have a 1px border and a subtle shadow. Dashboard cards for meetings should display a clear "Status Badge" in the top right corner and a "Time-stamp" label at the bottom.

### Form Fields
Input fields use a 1px light gray border that transitions to a 2px Teal border on focus. Labels should always be visible above the input, never hidden as placeholders.

### Status Badges
Small, pill-shaped indicators.
- **Processing:** Light Blue background with Dark Blue text.
- **Ready:** Light Green background with Dark Green text.
- **Error:** Light Red background with Dark Red text.

### Transcript Blocks
Alternating speaker segments. Speaker names are styled with the `label-sm` token in Deep Navy. The text itself uses `body-md` with extra vertical padding (16px) to ensure Sinhala scripts are perfectly legible.