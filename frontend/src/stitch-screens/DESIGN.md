---
name: Neon Disruptor
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c9ac'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9379'
  outline-variant: '#444933'
  surface-tint: '#abd600'
  primary: '#ffffff'
  on-primary: '#283500'
  primary-container: '#c3f400'
  on-primary-container: '#556d00'
  inverse-primary: '#506600'
  secondary: '#ffabf3'
  on-secondary: '#5b005b'
  secondary-container: '#fe00fe'
  on-secondary-container: '#500050'
  tertiary: '#ffffff'
  on-tertiary: '#00363d'
  tertiary-container: '#9cf0ff'
  on-tertiary-container: '#006f7c'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#c3f400'
  primary-fixed-dim: '#abd600'
  on-primary-fixed: '#161e00'
  on-primary-fixed-variant: '#3c4d00'
  secondary-fixed: '#ffd7f5'
  secondary-fixed-dim: '#ffabf3'
  on-secondary-fixed: '#380038'
  on-secondary-fixed-variant: '#810081'
  tertiary-fixed: '#9cf0ff'
  tertiary-fixed-dim: '#00daf3'
  on-tertiary-fixed: '#001f24'
  on-tertiary-fixed-variant: '#004f58'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-xl:
    fontFamily: Anton
    fontSize: 120px
    fontWeight: '400'
    lineHeight: 110px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Anton
    fontSize: 64px
    fontWeight: '400'
    lineHeight: 70px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Anton
    fontSize: 40px
    fontWeight: '400'
    lineHeight: 44px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.1em
spacing:
  unit: 8px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 80px
  section-gap: 160px
---

## Brand & Style

The design system is engineered for a premium, high-energy RTD beverage brand that blends the intensity of fitness culture with the sophistication of luxury nightlife. The brand personality is aggressive, unapologetic, and disruptive, yet technically precise—reflecting the "damage reduction" ethos through clean, clinical data visualization mixed with chaotic club-inspired visuals.

The visual style is **High-Contrast / Bold** with elements of **Cyber-Minimalism**. It utilizes a deep charcoal foundation to make neon accents "pop" with maximum luminance, mirroring the glow of a dark mansion party or a high-end gym at night. The hierarchy is tight and vertical, drawing inspiration from high-end editorial layouts but injecting them with the raw energy of street-style typography and vibrant color pops.

## Colors

This design system uses a pitch-black foundation to establish a "luxury underground" atmosphere. The palette is dominated by **Electric Green** (Primary), used for core calls to action and "damage reduction" stats, signaling health and vitality. **Neon Pink** (Secondary) represents the "party flavor" and experimental energy, while **Electric Blue** (Tertiary) provides a cooling, technical contrast for functional data and information.

Secondary and tertiary colors should be used as highlights, gradients, or glow effects. Neutral tones are kept strictly to deep charcoals and blacks to ensure the neon accents maintain their disruptive visual power without competing with the background.

## Typography

Typography is the primary driver of the brand's "aggressive" tone. **Anton** is used for massive, impactful headlines—often used in all-caps to create a sense of urgency and power. For technical data, nutritional facts, and "damage reduction" specifications, **JetBrains Mono** provides a precise, developer-centric aesthetic that feels clinical and trustworthy.

**Hanken Grotesk** serves as the primary body typeface, offering high legibility against dark backgrounds while maintaining a contemporary, sharp-edged look. Text should frequently utilize varying weights and high-contrast sizing to guide the user through complex product stories.

## Layout & Spacing

The layout follows a **Fluid Grid** philosophy with extreme verticality, mimicking the scrolling experience of a luxury lookbook. On desktop, a 12-column grid is used with generous margins to centralize focus on product photography. 

Spacing is intentional and dramatic; large "section-gaps" are used to separate the lifestyle imagery from the technical "damage reduction" data blocks. Components like product cards should use a tight 8px internal rhythm to feel compact and "engineered," while the overall page uses expansive white space (black space) to feel premium.

## Elevation & Depth

In this design system, depth is achieved through **Tonal Layers** and **Glow Effects** rather than traditional shadows. Surfaces are layered using slightly lighter shades of charcoal (e.g., `#1A1A1A` on top of `#0A0A0A`). 

To emphasize "Party Flavor," use subtle backdrop blurs (Glassmorphism) with tinted neon glows on interactive cards. Key interactive elements should appear as if they are "self-illuminated," casting a soft primary-colored ambient light onto the surface below them. Use thin, high-contrast borders (1px) in neon colors to define container edges without adding visual weight.

## Shapes

The shape language is strictly **Sharp (0)**. To reflect the aggressive and architectural nature of the brand, all buttons, containers, and image masks use 90-degree corners. This creates a "brutalist luxury" feel that differentiates the brand from softer, consumer-grade competitors. Occasional diagonal "slashes" or clipped corners may be used in labels to reinforce the "damage" theme.

## Components

### Buttons
Primary buttons are solid Electric Green with black text, strictly rectangular. Secondary buttons use a 1px Neon Pink border with a "glow-on-hover" state. All buttons use all-caps Anton for labels.

### Chips & Data Labels
Used for "Damage Reduction" metrics (e.g., "ZERO SUGAR"). These use the monospaced JetBrains Mono font, enclosed in a thin blue border with a subtle technical icon.

### Cards
Product cards feature "bleed-to-edge" photography. On hover, the card should reveal a technical overlay of ingredients using a scan-line animation effect or a slight pink/blue chromatic aberration.

### Input Fields
Inputs are minimal: a single bottom border in primary green. When focused, the border glows and the label shifts to a monospaced "technical readout" style.

### Party/Damage Toggle
A unique custom component—a large, tactile toggle that shifts the site's accent theme from Electric Green (Damage Reduction mode) to Neon Pink (Party Flavor mode), changing the data displayed.
