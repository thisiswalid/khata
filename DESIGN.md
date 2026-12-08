---
version: alpha
name: Apple
description: |
  Apple's design system embodies minimalist sophistication with an emphasis on
  clarity and restraint. The visual language combines generous whitespace,
  carefully calibrated typography scales, and a neutral canvas punctuated by a
  vibrant primary blue. The system prioritizes legibility and functionality over
  decoration, with interactions handled through subtle state changes rather than
  flashy transitions. The aesthetic is contemporary and refined, reflecting
  confidence in the product itself—surfaces are clean, text is crisp, and the
  occasional pop of accent color (whether the flagship blue or dark navy/warm
  tones in seasonal campaigns) serves a purpose rather than ornament.
source:
  url: "https://www.apple.com/"
  pagesAnalyzed: 6
  extractedAt: 2026-11-29
  tokensMeasured: true
colors:
  primary: "#0071E3"
  accent: "#2997FF"
  canvas: "#FFFFFF"
  surface: "#F5F5F7"
  on-primary: "#FFFFFF"
  ink: "#000000"
  body: "#1D1D1F"
  muted: "#F5F5F7"
  hairline: "#D2D2D7"
  accent-1: "#0066CC"
  accent-2: "#B64400"
  accent-3: "#000F3E"
  accent-4: "#822704"
  neutral-1: "#333336"
  neutral-2: "#E8E8ED"
  neutral-3: "#6E6E73"
typography:
  display-xl:
    fontFamily: "SF Pro Display"
    fontSize: 80px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -1.2px
  display-lg:
    fontFamily: "SF Pro Display"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: -0.58px
  display-md:
    fontFamily: "SF Pro Display"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: -0.28px
  display-sm:
    fontFamily: "SF Pro Display"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.14px
  display-xs:
    fontFamily: "SF Pro Display"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: 0px
  heading-xl:
    fontFamily: "SF Pro Display"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: 0.13px
  heading-lg:
    fontFamily: "SF Pro Display"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: 0.2px
  heading-lg-strong:
    fontFamily: "SF Pro Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.14
    letterSpacing: 0.2px
  heading-md:
    fontFamily: "SF Pro Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.17
    letterSpacing: 0.22px
  heading-sm:
    fontFamily: "SF Pro Display"
    fontSize: 19px
    fontWeight: 600
    lineHeight: 1.21
    letterSpacing: 0.23px
  heading-xs:
    fontFamily: "SF Pro Text"
    fontSize: 14.04px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: -0.12px
  body-md:
    fontFamily: "SF Pro Text"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: -0.37px
  body-md-strong:
    fontFamily: "SF Pro Text"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: -0.37px
  body-sm:
    fontFamily: "SF Pro Text"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.29
    letterSpacing: -0.22px
  body-sm-strong:
    fontFamily: "SF Pro Text"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.29
    letterSpacing: -0.22px
  body-xs:
    fontFamily: "SF Pro Text"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -0.12px
  body-xs-loose:
    fontFamily: "SF Pro Text"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: -0.12px
  button:
    fontFamily: "SF Pro Text"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 2.41
    letterSpacing: 0px
  caption-sm:
    fontFamily: "SF Pro Text"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: -0.12px
  caption-xs:
    fontFamily: "SF Pro Text"
    fontSize: 10px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.08px
rounded:
  none: 0px
  xs: 6px
  sm: 8px
  md: 11px
  lg: 28px
  full: 9999px
spacing:
  xxs: 8px
  xs: 12px
  sm: 16px
  md: 20px
  lg: 24px
  xl: 28px
  xxl: 32px
  xxxl: 36px
  section: 40px
  band: 44px
elevationStrategy: color-blocking
themes:
  derived: dark   # the other theme is the site's measured palette
  light:
    bg: "#FFFFFF"
    surface: "#F5F5F7"
    surfaceRaised: "#EBEBED"
    text: "#000000"
    textMuted: "#1D1D1F"
    border: "#D2D2D7"
    accent: "#0071E3"
    accentFg: "#FFFFFF"
    focusRing: "#0071E3"
    elevation: shadow
  dark:
    bg: "#090F16"
    surface: "#181D24"
    surfaceRaised: "#242930"
    text: "#F5F9FE"
    textMuted: "#9BA0A6"
    border: "#30353B"
    accent: "#007BF7"
    accentFg: "#0B0B0C"
    focusRing: "#0071E3"
    elevation: "border+surface"
components:
  button-filled:
    typography: "{typography.button}"
    textColor: "rgba(255, 255, 255, 0.92)"
    border: "3px solid rgba(255, 255, 255, 0.08)"
    height: 42px
    padding: "0px 14px 0px 14px"
    rounded: "{rounded.md}"
    backgroundColor: "rgb(22, 22, 23)"
  button-primary:
    typography: "{typography.body-md}"
    textColor: "{colors.on-primary}"
    height: 20px
    padding: "11px 21px 11px 21px"
    rounded: 980px
    backgroundColor: "{colors.primary}"
  button-filled-sm:
    typography: "{typography.body-sm}"
    textColor: "{colors.ink}"
    height: 36px
    padding: "8px 15px 8px 15px"
    rounded: "{rounded.sm}"
    backgroundColor: "{colors.surface}"
  button-primary-sm:
    typography: "{typography.body-sm}"
    textColor: "{colors.on-primary}"
    height: 18px
    padding: "8px 15px 8px 15px"
    rounded: 980px
    backgroundColor: "{colors.primary}"
  button-icon:
    textColor: "rgba(0, 0, 0, 0.48)"
    height: 24px
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
    rounded: "50%"
    backgroundColor: "rgba(210, 210, 215, 0.64)"
  button-outline:
    typography: "{typography.body-md}"
    textColor: "{colors.accent-1}"
    border: "1px solid {colors.accent-1}"
    height: 20px
    padding: "11px 21px 11px 21px"
    rounded: 980px
  card:
    typography: "{typography.body-xs-loose}"
    textColor: "rgba(0, 0, 0, 0.56)"
  card-2:
    textColor: "rgba(0, 0, 0, 0.88)"
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
    rounded: "{rounded.lg}"
    backgroundColor: "{colors.surface}"
  badge-filled:
    typography: "{typography.body-md-strong}"
    textColor: "{colors.hairline}"
    height: 32px
    padding: "6px 9px 6px 9px"
    rounded: "{rounded.xs}"
    backgroundColor: "rgba(245, 245, 247, 0.14)"
  badge-text:
    typography: "{typography.caption-sm}"
    textColor: "{colors.accent-2}"
    height: 16px
  navigation:
    textColor: "{colors.body}"
    height: 44px
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
    backgroundColor: "rgba(29, 29, 31, 0.8)"
  navigation-2:
    textColor: "{colors.body}"
    height: 44px
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
  footer:
    typography: "{typography.body-xs-loose}"
    textColor: "rgba(0, 0, 0, 0.56)"
    backgroundColor: "{colors.surface}"
  link:
    textColor: "{colors.accent}"
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
    backgroundColor: "{colors.ink}"
  link-lg:
    textColor: "{colors.accent}"
    fontSize: 17px
    fontFamily: "SF Pro Text"
    fontWeight: 400
    lineHeight: 1.47
states:
  button-focus-visible:
    target: button
    state: focus-visible
    opacity: 1
  link-hover:
    target: link
    state: hover
    textDecoration: none
  link-focus:
    target: link
    state: focus
    outline: none
  nav-hover:
    target: nav
    state: hover
    opacity: 1
  button-hover:
    target: button
    state: hover
    opacity: 1
  button-active:
    target: button
    state: active
    outline: none
  other-hover:
    target: other
    state: hover
    textColor: "{colors.ink}"
  other-focus-visible:
    target: other
    state: focus-visible
    outline: none
  link-focus-visible:
    target: link
    state: focus-visible
    outline: none
  other-focus:
    target: other
    state: focus
    outline: none
  link-disabled:
    target: link
    state: disabled
    textDecoration: none
  card-hover:
    target: card
    state: hover
    textDecoration: none
  other-active:
    target: other
    state: active
    outline: none
  input-focus:
    target: input
    state: focus
    outline: none
  link-active:
    target: link
    state: active
    textDecoration: none
  other-disabled:
    target: other
    state: disabled
    textDecoration: none
  card-focus-visible:
    target: card
    state: focus-visible
    outline: none
breakpoints:
  - width: 375
    containerWidth: 343
    gridColumns: 3
    navLinksVisible: 13
    menuToggleVisible: true
    headingPx: 32
    bodyPx: 17
    sectionPaddingX: 0
  - width: 768
    containerWidth: 736
    gridColumns: 3
    navLinksVisible: 3
    menuToggleVisible: true
    headingPx: 48
    bodyPx: 17
    sectionPaddingX: 12
  - width: 1024
    containerWidth: 980
    gridColumns: 3
    navLinksVisible: 78
    menuToggleVisible: true
    headingPx: 48
    bodyPx: 17
    sectionPaddingX: 12
  - width: 1280
    containerWidth: 980
    gridColumns: 3
    navLinksVisible: 78
    menuToggleVisible: true
    headingPx: 56
    bodyPx: 17
    sectionPaddingX: 12
  - width: 1440
    containerWidth: 980
    gridColumns: 3
    navLinksVisible: 78
    menuToggleVisible: true
    headingPx: 56
    bodyPx: 17
    sectionPaddingX: 12
coverage:
  statesFound: 108
  gradientsFound: 0
  rolesUnassigned: 7
  archetypesUnnamed: 0
  archetypesDetected: 0
  responsiveMeasured: true
  stylesheetsBlocked: true
  semanticRampDeclared: false
---

# Design System Inspired by Apple

## 1. Visual Theme & Atmosphere

Apple's design system embodies minimalist sophistication with an emphasis on clarity and restraint. The visual language combines generous whitespace, carefully calibrated typography scales, and a neutral canvas punctuated by a vibrant primary blue. The system prioritizes legibility and functionality over decoration, with interactions handled through subtle state changes rather than flashy transitions. The aesthetic is contemporary and refined, reflecting confidence in the product itself—surfaces are clean, text is crisp, and the occasional pop of accent color (whether the flagship blue or dark navy/warm tones in seasonal campaigns) serves a purpose rather than ornament.

**Key Characteristics**

- Minimalist, reserved aesthetic with emphasis on whitespace and typography
- Neutral grounding palette (whites, grays, blacks) with selective color accents
- Generous padding and spacing throughout, reinforcing the "breathing room" philosophy
- Precision typography with negative letter-spacing on display sizes
- Pill-shaped primary buttons (`{rounded.full}`) contrasting with sharp cards (`{rounded.none}`)
- Single, understated shadow model—depth primarily from surface color blocking, not layering
- Focus states use a consistent `2px solid` outline in primary blue
- Responsive breakpoints that collapse navigation without losing content hierarchy

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#0071E3`): Primary CTA button fills, link text on dark backgrounds, active/focus states, brand mark accents

### Accent Colors
- **Accent Secondary** (`{colors.accent}` — `#2997FF`): Secondary accent, hero band highlight
- **Decorative Accent 1** (`{colors.accent-1}` — `#0066CC`): Decorative element (campaign or seasonal use)
- **Decorative Accent 2** (`{colors.accent-2}` — `#B64400`): Warm accent, campaign/seasonal graphics
- **Decorative Accent 3** (`{colors.accent-3}` — `#000F3E`): Deep navy, decorative backgrounds
- **Decorative Accent 4** (`{colors.accent-4}` — `#822704`): Rich brown, campaign/seasonal use

### Interactive
- **Link Text** (`{colors.accent}` — `#2997FF`): Hyperlinks on light backgrounds; underline on hover
- **Outline Button Text** (`{colors.accent-1}` — `#0066CC`): Secondary button text (outline variant)

### Neutral Scale
- **Canvas / On Primary** (`{colors.canvas}` — `#FFFFFF`): Default page background; label/text color on brand surfaces
- **Surface / Muted** (`{colors.surface}` — `#F5F5F7`): Card and panel backgrounds; secondary UI surfaces
- **Ink / Heading** (`{colors.ink}` — `#000000`): Primary headings and display text
- **Body Text** (`{colors.body}` — `#1D1D1F`): Body copy, standard paragraph text
- **Neutral Tertiary** (`{colors.neutral-3}` — `#6E6E73`): Secondary/tertiary text, muted labels
- **Neutral Secondary** (`{colors.neutral-2}` — `#E8E8ED`): Soft background separators
- **Neutral Tertiary** (`{colors.neutral-1}` — `#333336`): Deep neutral text (rarely used)

### Surface & Borders
- **Hairline / Border** (`{colors.hairline}` — `#D2D2D7`): 1px dividers, section separators, subtle borders
- **Canvas** (`{colors.canvas}` — `#FFFFFF`): Primary surface for content

## 3. Typography Rules

### Font Family

**Primary:** SF Pro Display (headings, display sizes)
- Fallback: `-apple-system, BlinkMacSystemFont, sans-serif`

**Secondary:** SF Pro Text (body, UI, buttons)
- Fallback: `-apple-system, BlinkMacSystemFont, sans-serif`

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| **Display XL** | SF Pro Display | 80px | 600 | 1.05 | -1.2px | Hero headings, maximum emphasis |
| **Display LG** | SF Pro Display | 64px | 600 | 1.06 | -0.58px | Large section headings |
| **Display MD** | SF Pro Display | 56px | 600 | 1.07 | -0.28px | Major headings, page headers |
| **Display SM** | SF Pro Display | 48px | 600 | 1.08 | -0.14px | Section headings, h1/h2 role |
| **Display XS** | SF Pro Display | 40px | 600 | 1.1 | 0px | Subsection headings |
| **Heading XL** | SF Pro Display | 32px | 600 | 1.13 | 0.13px | Large content headings |
| **Heading LG** | SF Pro Display | 28px | 400–600 | 1.14 | 0.2px | Medium headings, flexible weight |
| **Heading SM** | SF Pro Display | 19px | 600 | 1.21 | 0.23px | Small headings, h4 role |
| **Heading XS** | SF Pro Display | 14.04px | 600 | 1.33 | -0.12px | Tertiary headings, h3 role |
| **Body MD** | SF Pro Text | 17px | 400 | 1.18 | -0.37px | Standard paragraph, default body text |
| **Body MD Strong** | SF Pro Text | 17px | 600 | 1.18 | -0.37px | Emphasized body text, bold paragraphs |
| **Body SM** | SF Pro Text | 14px | 400 | 1.29 | -0.22px | Secondary body, fine print |
| **Body SM Strong** | SF Pro Text | 14px | 600 | 1.29 | -0.22px | Emphasized secondary body |
| **Body XS** | SF Pro Text | 12px | 400 | 1 | -0.12px | Links, inline text |
| **Body XS Loose** | SF Pro Text | 12px | 400 | 1.33 | -0.12px | List items, loose line spacing |
| **Caption SM** | SF Pro Text | 12px | 600 | 1.33 | -0.12px | Captions, metadata labels |
| **Caption XS** | SF Pro Text | 10px | 600 | 1.2 | -0.08px | Tiny labels, footnotes |
| **Button** | SF Pro Text | 17px | 400 | 2.41 | 0px | CTA button text, default interactive size |

### Principles

- **Precision tracking:** Display sizes employ consistent negative letter-spacing (down to -1.2px at largest) to tighten composition and enhance visual hierarchy
- **Optical alignment:** Line heights are intentionally loose (1.05–1.33) to accommodate the negative tracking and ensure readable rhythm
- **Weight hierarchy:** SF Pro Display dominates headings; weights shift from 600 bold for emphasis to 400 regular for supporting text
- **Functional scale:** Body defaults to 17px (`{typography.body-md}`); secondary text drops to 14px (`{typography.body-sm}`) or 12px (`{typography.body-xs}`) as context demands
- **Baseline consistency:** All text uses the same font families across the system; switches between SF Pro Display and SF Pro Text mark structural hierarchy shifts, not stylistic variation

## 4. Component Stylings

### Buttons

**Primary Button**
- Background: `{colors.primary}` (`#0071E3`)
- Text color: `{colors.canvas}` (`#FFFFFF`)
- Padding: `11px 21px`
- Font: `{typography.button}` (17px, 400, SF Pro Text)
- Border radius: `{rounded.full}` (9999px / pill-shaped)
- Border: `1px solid transparent`
- Height: `20px` (content) + padding = `42px` total
- Box-shadow: `none`

**Primary Button (Small)**
- Background: `{colors.primary}` (`#0071E3`)
- Text color: `{colors.canvas}` (`#FFFFFF`)
- Padding: `8px 15px`
- Font: `{typography.body-sm}` (14px, 400, SF Pro Text)
- Border radius: `{rounded.full}` (9999px)
- Border: `1px solid transparent`
- Height: `18px` (content) + padding = `34px` total
- Box-shadow: `none`

**Secondary / Outline Button**
- Background: `transparent`
- Text color: `{colors.accent-1}` (`#0066CC`)
- Padding: `11px 21px`
- Font: `{typography.button}` (17px, 400, SF Pro Text)
- Border: `1px solid #0066CC`
- Border radius: `{rounded.full}` (9999px)
- Height: `42px` total
- Box-shadow: `none`

**Filled Button (Dark/Overlay)**
- Background: `rgba(22, 22, 23, 1)` (near-black)
- Text color: `rgba(255, 255, 255, 0.92)`
- Padding: `0px 14px`
- Font: `{typography.button}` (17px, 400, SF Pro Text)
- Border: `3px solid rgba(255, 255, 255, 0.08)`
- Border radius: `{rounded.md}` (11px)
- Height: `42px`
- Box-shadow: `none`
- Use: Dark/translucent overlays, hero sections

**Filled Button Small (Light)**
- Background: `{colors.surface}` (`#F5F5F7`)
- Text color: `{colors.ink}` (`#000000`)
- Padding: `8px 15px`
- Font: `{typography.body-sm}` (14px, 400, SF Pro Text)
- Border: `1px solid transparent`
- Border radius: `{rounded.sm}` (8px)
- Height: `36px` total
- Box-shadow: `none`

**Icon Button**
- Background: `rgba(210, 210, 215, 0.64)` (light neutral)
- Text color: `rgba(0, 0, 0, 0.48)` (muted)
- Padding: `0px` (square icon-only container)
- Border radius: `50%` (circular)
- Size: `24px × 24px`
- Border: `none`
- Box-shadow: `none`

### Cards & Containers

**Default Card**
- Background: `transparent`
- Border: `none`
- Border radius: `{rounded.none}` (0px / sharp corners)
- Padding: `0px` (cards are content-defined)
- Box-shadow: `none`

**Muted Card / Panel**
- Background: `{colors.surface}` (`#F5F5F7`)
- Border: `none`
- Border radius: `{rounded.lg}` (28px)
- Padding: `0px` (variable per use)
- Dimensions: example 1260px wide × 480px tall
- Box-shadow: `none`

### Inputs & Forms

**Input Focus State**
- Outline: `2px solid #0071E3` (`{colors.primary}`)
- Border radius: inherits from input (varies)

**Text Input (inferred from interaction data)**
- Default outline: `none`
- Focus outline: `2px solid #0071E3`
- Border: typically `1px solid {colors.hairline}` (`#D2D2D7`)

### Navigation

**Global Navigation Bar**
- Background: `rgba(29, 29, 31, 0.8)` (semi-transparent dark, blurred effect typical)
- Height: `44px`
- Text color: `{colors.body}` (`#1D1D1F`)
- Font: `{typography.button}` (17px, 400, SF Pro Text)
- Border: `none`
- Padding: `0px` (full-width bar)
- Hover text color: lighter gray or white (context-dependent)

**Navigation Bar (Light Background Variant)**
- Background: `transparent` or `rgba(0, 0, 0, 0)`
- Text color: `{colors.body}` (`#1D1D1F`)
- Height: `44px`
- Font: `{typography.button}` (17px, 400, SF Pro Text)
- Hover text color: `rgb(0, 0, 0)` (full black)

### Badges

**Filled Badge**
- Background: `rgba(245, 245, 247, 0.14)` (subtle surface tint)
- Text color: `{colors.hairline}` (`#D2D2D7`)
- Padding: `6px 9px`
- Font: `{typography.caption-sm}` (12px, 600, SF Pro Text)
- Border radius: `{rounded.xs}` (6px)
- Height: `32px` total
- Border: `none`

**Text Badge**
- Background: `transparent`
- Text color: `{colors.accent-2}` (`#B64400`) (warm accent for seasonal/campaign badges)
- Padding: `0px` (text-only)
- Font: `{typography.caption-sm}` (12px, 600, SF Pro Text)
- Border: `none`

### Footer

**Footer Container**
- Background: `{colors.surface}` (`#F5F5F7`)
- Text color: `rgba(0, 0, 0, 0.56)` (muted text)
- Font: `{typography.body-xs}` (12px, 400, SF Pro Text)
- Border: `none`
- Padding: `0px` (variable per section)
- Height: responsive (1069px at full width, 676.5px at smaller)

## 5. Layout Principles

### Spacing System

**Base unit:** `{spacing.xxs}` = `8px`

**Scale:**
- `{spacing.xxs}` = `8px` — micro-spacing between inline elements
- `{spacing.xs}` = `12px` — tight spacing, component gaps
- `{spacing.sm}` = `16px` — standard padding, internal spacing
- `{spacing.md}` = `20px` — medium padding, section breaks
- `{spacing.lg}` = `24px` — generous padding, feature spacing
- `{spacing.xl}` = `28px` — large gaps between sections
- `{spacing.xxl}` = `32px` — extra-large padding, major sections
- `{spacing.xxxl}` = `36px` — broad spacing for major content blocks
- `{spacing.section}` = `40px` — section-level vertical spacing
- `{spacing.band}` = `44px` — full-height hero bands and feature blocks

**Usage context:**
- Buttons: `8px` to `11px` internal padding (Y), `15px` to `21px` horizontal (X)
- Cards: `0px` padding (content-defined)
- Sections: `{spacing.section}` to `{spacing.band}` between major blocks
- Whitespace: generous use of `{spacing.md}` to `{spacing.lg}` between components

### Grid & Container

**Max content width:** `980px` (measured at 1024px+ viewports)
- Full-page navigation width: `1440px` (edge-to-edge)
- Column count: `3` columns (responsive layout, not visible grid)

**Section horizontal padding:**
- Mobile (375px): `0px` (edge-to-edge)
- Tablet (768px): `{spacing.xs}` = `12px`
- Desktop (1024px+): `{spacing.xs}` = `12px`

**Container strategy:**
- Content flows to `980px` max width, centered on larger viewports
- Full-width bands (navigation, hero, footer) extend edge-to-edge
- Sections use consistent horizontal margin/padding to create visual rhythm

### Whitespace Philosophy

The system prioritizes breathing room. Whitespace is not an afterthought but a primary design decision—sections are generously separated, text has ample line-height, and UI elements have clear visual separation. This creates a sense of calm, clarity, and premium positioning. Padding and gaps are measured in multiples of the `8px` base unit, ensuring consistent visual rhythm. Large display text uses negative tracking to remain optically balanced despite the openness around it.

### Border Radius Scale

- `{rounded.none}` = `0px` — sharp corners; cards, legacy components
- `{rounded.xs}` = `6px` — badge containers, tight radius elements
- `{rounded.sm}` = `8px` — small buttons, fine-grained components
- `{rounded.md}` = `11px` — dark overlay buttons, mid-range radius
- `{rounded.lg}` = `28px` — large panels, feature cards, significant radius
- `{rounded.full}` = `9999px` — primary buttons, secondary buttons, pill-shaped interactive elements

**Component-specific radii (as measured):**
- Buttons (primary/secondary): `{rounded.full}` (9999px)
- Cards: `{rounded.none}` (0px) or `{rounded.lg}` (28px for muted panels)
- Badges: `{rounded.xs}` (6px)
- Small buttons: `{rounded.sm}` (8px)
- Overlay buttons: `{rounded.md}` (11px)
- Images/media containers: `{rounded.lg}` (28px)

## 6. Depth & Elevation

| Level | Treatment | Use |
|---|---|---|
| Flat | No shadow; `rgba(0, 0, 0, 0)` | Default cards, backgrounds, most surfaces |
| Raised | `rgba(0, 0, 0, 0) 0px 0px 0px 1px inset` | Modal containers; subtle inset border definition |

**Shadow Philosophy:**

Apple's system employs a minimal, color-blocking approach to depth rather than layered shadows. The single defined shadow is an **inset 1px border** (`rgba(0, 0, 0, 0) 0px 0px 0px 1px inset`), used subtly on modals and contained elements to delineate boundaries without visual weight. Depth is primarily communicated through **surface color changes**—light neutrals (`{colors.surface}` / `#F5F5F7`) appear lifted against white (`{colors.canvas}` / `#FFFFFF`), and dark overlays create containment. Hover states use **opacity shifts** and **scale transforms** (measured up to `scale(1.01929)` on some interactive elements) rather than shadow intensification. This creates a modern, flat aesthetic that emphasizes clarity and content over visual drama.

### Opacity Levels

- **36%** (0.36) — Disabled states, deeply muted interactions
- **42%** (0.42) — Disabled links, reduced visibility
- **75%** (0.75) — Secondary visual weight
- **80%** (0.80) — Strong secondary, reduced emphasis
- **93%** (0.93) — Nearly opaque, subtle reduction
- **100%** (1.00) — Full opacity, primary states

### Z-index / Layering

- **1–7** — Base content and static elements
- **30** — Dropdowns, tooltips, overlays

## 7. Do's and Don'ts

### Do

- Use `{colors.primary}` (`#0071E3`) for all primary CTA buttons and focus states
- Apply pill-shaped (`{rounded.full}`) buttons only to primary/secondary actions; use square or rounded-corner buttons for tertiary UI
- Employ generous whitespace and padding; lean on `{spacing.md}` to `{spacing.lg}` between sections
- Use negative letter-spacing on display-size headings exactly as specified (e.g., `-1.2px` on `{typography.display-xl}`)
- Maintain a 2px blue focus outline (`2px solid #0071E3`) for keyboard navigation and accessibility
- Build responsive layouts that collapse the navigation menu at small viewports while preserving content hierarchy
- Use `{colors.hairline}` (`#D2D2D7`) for 1px dividers and subtle borders
- Leverage color-blocking (surface changes like `{colors.surface}` on `{colors.canvas}`) for depth rather than shadows
- Apply opacity shifts (`42%`, `80%`, `93%`, etc.) for disabled, muted, and secondary states
- Match border radii to component purpose: pills for buttons, sharp for cards, 28px for feature panels

### Don't

- Do not use shadows for depth; the system is color-block based with single inset-border definition only
- Do not round corners on card backgrounds unless they are feature/muted panels (`{rounded.lg}` only)
- Do not add extra letter-spacing to body or button text; use the negative tracking on display sizes only
- Do not use decorative accent colors (`{colors.accent-2}`, `{colors.accent-3}`, `{colors.accent-4}`) for primary UI; reserve them for seasonal campaigns and illustrations
- Do not apply multiple focus outline styles; always use `2px solid #0071E3`
- Do not create custom button sizes; stick to the two measured variants (full-size and small)
- Do not scale buttons on hover to more than `scale(1.01929)`; keep transforms minimal
- Do not use disabled opacity below `36%` or above `100%`; the range defines the system's reduction scale
- Do not invent new semantic colors (error, success, warning); the site declares none
- Do not create a dark mode from this system; only the extracted light theme is defined

## 8. Responsive Behavior

### Breakpoints

| Viewport | Width | Content Column | Nav Links Visible | Menu Toggle | Largest Heading | Body Text | Section Padding-X |
|---|---|---|---|---|---|---|---|
| Mobile | 375px | 343px | 13 total | Yes | 32px (`{typography.display-xs}`) | 17px (`{typography.body-md}`) | 0px |
| Tablet | 768px | 736px | 3 visible | Yes | 48px (`{typography.display-sm}`) | 17px (`{typography.body-md}`) | 12px (`{spacing.xs}`) |
| Desktop | 1024px | 980px | 78 visible (full nav) | Yes | 48px (`{typography.display-sm}`) | 17px (`{typography.body-md}`) | 12px (`{spacing.xs}`) |
| Wide (1280px+) | 1280px+ | 980px (capped) | 78 visible | Yes | 56px (`{typography.display-md}`) | 17px (`{typography.body-md}`) | 12px (`{spacing.xs}`) |

**Breakpoint strategy:**
- **375px → 768px transition:** Largest heading scales from 32px to 48px; content column expands from 343px to 736px; section padding changes from 0px to 12px
- **768px → 1024px transition:** Nav collapse completes (menu remains toggle); heading size stabilizes at 48px
- **1024px → 1280px transition:** Heading bumps to 56px; content max-width remains capped at 980px (prevents full-width expansion)

### Touch Targets

- **Minimum height:** `44px` (navigation bar, full-height buttons)
- **Minimum width:** 44px (square icon buttons, circular interactions)
- **Standard CTA button:** `42px` height (measured full: padding + content)
- **Link hit area:** Implicit from text; focus outline provides visual feedback

### Collapsing Strategy

- **Mobile (375px):** Full-width layout, edge-to-edge sections (`0px` padding), largest heading `{typography.display-xs}` (40px), navigation hamburger menu active
- **Tablet (768px):** Sections gain horizontal padding (`{spacing.xs}` = 12px), heading bumps to `{typography.display-sm}` (48px), navigation menu remains toggle
- **Desktop (1024px+):** Content-width cap at 980px, full navigation bar visible (13–78 links depending on category page), heading scales to `{typography.display-md}` (56px) at 1280px+
- **Column behavior:** 3-column grid throughout all breakpoints (measured, not visible in UI; underpins spacing proportions)
- **Whitespace:** Maintains rhythm by scaling section padding and gaps proportionally; never collapses to `0px` on larger viewports

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary CTA:** Primary (`{colors.primary}` — `#0071E3`) — use for buttons, links, focus states
- **Page Background:** Canvas (`{colors.canvas}` — `#FFFFFF`)
- **Secondary Surface:** Surface (`{colors.surface}` — `#F5F5F7`) — card backgrounds, panels
- **Heading Text:** Ink (`{colors.ink}` — `#000000`)
- **Body Text:** Body (`{colors.body}` — `#1D1D1F`)
- **Borders & Dividers:** Hairline (`{colors.hairline}` — `#D2D2D7`)
- **Secondary Link:** Accent (`{colors.accent}` — `#2997FF`)
- **Outline Button:** Accent 1 (`{colors.accent-1}` — `#0066CC`)
- **Muted Text:** Neutral 3 (`{colors.neutral-3}` — `#6E6E73`)

### Iteration Guide

1. **Button shape is deliberate:** Primary and secondary buttons use `{rounded.full}` (pill); all other buttons use `{rounded.sm}` (8px) or `{rounded.md}` (11px). Do not round all buttons uniformly.

2. **Typography tracking is not optional:** Display sizes (`{typography.display-xl}` through `{typography.display-xs}`) carry negative letter-spacing (from -1.2px to 0px). Maintain exact values to preserve optical hierarchy.

3. **Depth is surface color, not shadow:** Use `{colors.surface}` on `{colors.canvas}` to create visual separation. The only defined shadow is a 1px inset border on modals; do not add drop-shadows.

4. **Focus states are always `2px solid #0071E3`:** Every interactive element (button, link, input) must render a consistent blue outline on `:focus-visible`.

5. **Spacing multiples are `8px` base:** All padding, margins, and gaps use the scale (`8px`, `12px`, `16px`, `20px`, `24px`, `28px`, `32px`, `36px`, `40px`, `44px`). Never use arbitrary values.

6. **Responsive collapse happens at 768px:** Navigation and heading sizes shift at this boundary; use media queries to swap `{typography.display-xs}` → `{typography.display-sm}` and similar transitions.

7. **Opacity shifts indicate state:** Disabled elements use `0.42` or `0.36` opacity; hover/active states may scale transforms up to `1.01929` but never change background colors—opacity conveys state change.

8. **Card styling is contextual:** Default cards have `{rounded.none}` and no shadow; muted panels use `{rounded.lg}` and `{colors.surface}` background. Do not apply radius to all cards.

9. **Decorative colors are campaign-only:** `{colors.accent-2}`, `{colors.accent-3}`, `{colors.accent-4}` appear in seasonal hero graphics and illustrations, not core UI. Never use them for primary buttons or interactive states.

10. **Max content width is 980px:** All centered content respects this cap at desktop sizes; full-width bands (nav, hero, footer) extend edge-to-edge.

## 10. Known Gaps

- **No explicit error/success/warning states:** The site does not expose semantic color roles for form validation or alerts. Error/success/warning palettes do not exist in this extraction.
- **Interaction states partially documented:** The extraction includes focus, hover, active, and disabled pseudo-classes for buttons, links, and form elements, but not all surfaces (e.g., card containers may have undocumented hover behavior). Surfaces behind authentication were not visited, so state behavior in protected areas is unknown.
- **No gradients or decorative meshes:** The system uses solid colors and opacity shifts only; no gradient definitions or mesh backgrounds were found.
- **Seven accent colors lack assigned roles:** `{colors.accent-1}`, `{colors.accent-2}`, `{colors.accent-3}`, `{colors.accent-4}`, `{colors.neutral-1}`, `{colors.neutral-2}`, `{colors.neutral-3}` are measured but have no declared UI role. They likely serve decorative or campaign purposes, but their exact use is not definitively extracted.
- **Dark mode not measured:** Only the light theme was analyzed. If a dark mode exists on the site, it was not captured and should not be assumed from this document.
- **Transition / animation timing:** Hover and active states are documented as CSS property changes (opacity, transform, color), but easing curves, duration, and animation specifications are not extracted.
- **Touch-specific states:** While touch targets are inferred from the 44px navigation bar, touch-specific visual feedback (e.g., long-press, tap feedback) is not explicitly documented.
- **Print styles and high-contrast modes:** These variants were not measured and do not appear in the extraction.
- **Third-party components:** Any components loaded from external libraries or iframes are not represented; only on-page, first-party styled elements are included.

---

**Coverage:** 6 pages analysed; spanning Apple Store, Mac, iPad, iPhone, Watch, and Vision product categories. This extraction represents systemic design decisions rather than page-specific customization.