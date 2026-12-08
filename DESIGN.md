---
name: Sariventory
description: Practical inventory and point of sale for small stores.
colors:
  primary: "#16705f"
  primary-hover: "#115b4d"
  primary-container: "#e8f3ee"
  on-primary: "#ffffff"
  warning: "#9a5a09"
  warning-container: "#fff4dc"
  danger: "#b33e39"
  danger-container: "#fff0ee"
  neutral-bg: "#fbfcfa"
  neutral-panel: "#f3f6f2"
  neutral-surface: "#ffffff"
  neutral-border: "#e2e9e1"
  neutral-text: "#192521"
  neutral-muted: "#5f6d66"
  dark-bg: "#111815"
  dark-panel: "#19221e"
  dark-surface: "#1c2722"
  dark-border: "#303e37"
  dark-text: "#edf4ef"
  dark-muted: "#b2c0b8"
  dark-primary: "#6ed0b2"
  dark-primary-hover: "#8be0c6"
  dark-primary-container: "#203a30"
  dark-on-primary: "#10241c"
  dark-warning: "#f1bd67"
  dark-warning-container: "#3d311b"
  dark-danger: "#ff8a80"
  dark-danger-container: "#3d2422"
  preview-blue-bg: "#e9f0f6"
  preview-blue-text: "#426784"
typography:
  display:
    fontFamily: "Rubik, Nunito Sans, system-ui, sans-serif"
    fontSize: "clamp(25px, 2.5vw, 31px)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Nunito Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: "6px"
  md: "8px"
  lg: "8px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "6px"
    padding: "9px 16px"
    height: "42px"
  button-quiet:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text}"
    rounded: "6px"
    padding: "9px 16px"
  input:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text}"
    rounded: "6px"
    padding: "9px 12px"
    height: "44px"
---

# Design System: Sariventory

## Overview

**Creative North Star: “Practical Counter Ledger”**

Sariventory is a working tool for shop owners and staff. Its interface should feel direct, calm, and easy to scan during counter work. Use a clear left-aligned hierarchy, restrained shop green, readable quantities, and thin borders to organize records.

The existing product pairs a public information page with a dense store workspace. Keep the public page’s sample data clearly illustrative. App screens prioritize quick transactions, stock checks, and store records over decorative presentation.

**Key Characteristics:**
- Muted shop green, with the existing light and dark theme tokens.
- Flat surfaces separated by fine borders and whitespace.
- Practical, restrained controls with clear primary actions.

## Colors

The palette is built around the existing green accent, neutral surfaces, and separate warning and error states. Dark mode has its own existing semantic values. The public page’s sample product mark uses the existing blue pair listed below.

### Primary
- **Muted Shop Green** (`--acc`, `#16705f`): Primary actions, links, active navigation, and positive emphasis in the light theme.
- **Deep Shop Green** (`--acc-hover`, `#115b4d`): Existing light-theme hover state.
- **Pale Shop Green** (`--accbg`, `#e8f3ee`): Selected and supporting surfaces in the light theme.
- **Dark Theme Shop Green** (`#6ed0b2`): Accent in the dark theme; `#8be0c6` is its existing hover value.

### Neutral
- **Paper** (`--bg`, `#fbfcfa`): Light-theme page background.
- **Panel** (`--panel`, `#f3f6f2`): Light-theme grouped surface and table header.
- **White Surface** (`--surface`, `#ffffff`): Light-theme controls and cards.
- **Fine Border** (`--line`, `#e2e9e1`): Dividers, outlines, and table rules.
- **Ink** (`--text`, `#192521`): Primary light-theme text.
- **Muted Ink** (`--mute`, `#5f6d66`): Supporting text and labels.
- **Dark Surface Set** (`#111815`, `#19221e`, `#1c2722`): Existing page, panel, and surface values in dark mode.
- **Dark Border and Text** (`#303e37`, `#edf4ef`, `#b2c0b8`): Existing dark-theme border, primary text, and muted text.
- **Preview Blue** (`#e9f0f6` with `#426784`): Existing accent pair limited to a sample product mark on the public page.

### Named Rules
**The Existing Palette Rule.** Reuse the current semantic variables. Derive any tint or shade from those values; add no new palette colors.

## Typography

- **Display Font:** Rubik (with Nunito Sans fallback)
- **Body Font:** Nunito Sans (with system sans-serif fallback)
- **Label/Mono Font:** No distinct label font; receipt and code-like values may use the existing system monospace stack.

**Character:** Rubik gives headings a compact, friendly shape. Nunito Sans carries interface labels, forms, and records with a readable, familiar rhythm.

### Hierarchy
- **Display** (700, `clamp(25px, 2.5vw, 31px)`, 1.2): Store and page headings in the app shell; the public landing page currently uses its own larger heading scale.
- **Headline** (600–700, usually 17–20px, 1.25–1.35): Section titles and dialog titles.
- **Body** (400, 15px, 1.55): General interface copy and form values.
- **Label** (600, 11–14px): Table headings, field labels, metadata, and compact status text.

### Named Rules
**The Ledger Rule.** Use tabular numerals for quantities and money where the existing component already supports them. Keep labels left-aligned and numeric values right-aligned.

## Layout

The app shell gives `main` a maximum width of 1280px, with page content capped at 1120px. Desktop pages use a left navigation sidebar; at 760px and below, navigation changes to a compact top bar and bottom tab bar. The mobile navigation's More action opens a grouped sheet.

Content uses flexible grids for summaries and paired lists. Tables become stacked records on small screens; the product table changes earlier, at 1000px. The public landing page uses a compact two-column intro and flat two-column feature list that stacks below 540px. Its three-column setup sequence stacks below 760px. Existing CSS uses 4-8px control gaps and 10-18px layout gaps. For refinements, standardize on a 4px base, using 8px for close grouping and 16px for section padding.

## Elevation & Depth

The shared shadow tokens are `none`. Separate most content with surface color, a 1px border, and whitespace. Existing dropdown menus and segmented controls use small shadows to distinguish an active floating or selected layer; do not extend those shadows to every container.

## Motion

Use soft `ease-in-out` transitions for control colors and borders. Page, login, dialog, dropdown, toast, and sheet entries use brief opacity changes with 4–8px vertical travel. Avoid hover lift, bounce, and scale. Respect `prefers-reduced-motion`.

## Shapes

The shared tokens are 6px, 8px, and 8px radii. Inputs, buttons, and filter chips use 6px; cards, dialogs, and larger work surfaces use 8px. Compact status markers keep their existing pill shape. Keep corners modest and avoid oversized rounded containers.

## Components

### Buttons
- **Shape:** 6px radius.
- **Primary:** Shop green background with the matching on-accent text; standard padding is `9px 16px`.
- **Quiet:** Surface background, neutral text, and a 1px line border.
- **Hover / Focus:** Use a subtle color or border change. Keep keyboard focus visible with the existing accent outline and focus token.
- **Touch:** App buttons are at least 42px tall; mobile controls are at least 40px tall.

### Cards / Containers
- **Background:** Use the semantic surface token for records and controls; use panel for grouped or secondary regions.
- **Border:** Thin semantic line; avoid a shadow around each item.
- **Internal Padding:** Common containers use 12px, with tighter spacing in tables and lists.

### Inputs / Fields
- **Style:** Surface background, 1px line border, 6px radius, and readable padding.
- **Focus:** Accent border, visible outline, and the existing focus token.
- **Mobile:** Inputs are at least 46px tall and use 16px text to avoid browser zoom.

### Tables
- **Style:** Compact rows, muted header background, 1px dividers, and left-aligned labels.
- **Mobile:** Convert rows to labeled stacked records; keep values and actions readable without horizontal scrolling.

### Navigation
- **Desktop:** Grouped sidebar with line icons and one clear active state.
- **Mobile:** Store name in the top bar; primary destinations in the bottom tab bar; remaining destinations in the More sheet.

## Do's and Don'ts

### Do:
- **Do** keep current CSS color values and semantic meanings.
- **Do** align labels left and monetary or quantity values right.
- **Do** use clear type steps, compact lists, thin borders, and whitespace.
- **Do** keep mobile controls at least 40px tall.
- **Do** preserve current routes, state, permissions, API calls, and component props.

### Don't:
- **Don't** add gradients, glass effects, glow, or decorative blur.
- **Don't** add new colors, gradients, emoji icons, or marketing-style headings to working screens.
- **Don't** use large rounded cards, heavy shadows, oversized pills, or decorative hover motion.
- **Don't** rearrange data in a way that obscures quantities, prices, stock levels, or status.
