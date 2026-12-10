---
name: CloudKitchen Pro
description: A kitchen pass for recipes and pantry; paper dockets hung on a steel rail over charcoal.
colors:
  fire: "#d6452b"
  fire-ink: "#b8361f"
  fire-hover: "#e2583e"
  tick: "#2c7a4b"
  amber: "#a86a00"
  pass: "#2b2d30"
  pass-deep: "#1f2123"
  pass-line: "#3b3e42"
  steel-hi: "#dfe2e5"
  steel: "#9aa1a6"
  steel-lo: "#5f656a"
  on-pass: "#f1f1ee"
  on-pass-dim: "#b6babe"
  paper: "#fbfaf6"
  paper-2: "#f1efe7"
  paper-line: "#d9d5c8"
  ink: "#232323"
  ink-dim: "#5c5a55"
typography:
  display:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.1
    fontVariation: "'wdth' 70"
  headline:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 78"
  title:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 85"
  docket:
    fontFamily: "Martian Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.6
    fontVariation: "'wdth' 92"
  docket-title:
    fontFamily: "Martian Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.95rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 85"
  stamp:
    fontFamily: "Martian Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.72rem"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "0.1em"
rounded:
  base: "2px"
  stamp: "3px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "24px"
  s6: "32px"
  s7: "48px"
  s8: "64px"
components:
  button-fire:
    backgroundColor: "{colors.fire}"
    textColor: "#ffffff"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "40px"
  button-fire-hover:
    backgroundColor: "{colors.fire-hover}"
  button-steel:
    backgroundColor: "transparent"
    textColor: "{colors.on-pass}"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "40px"
  button-steel-hover:
    backgroundColor: "{colors.pass-line}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "40px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.fire-ink}"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "8px 12px"
    height: "40px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "24px"
  docket:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.docket}"
    padding: "16px 16px 31px"
  stamp:
    textColor: "{colors.fire-ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "1px 8px"
  stamp-ok:
    textColor: "{colors.tick}"
  filter-chip:
    backgroundColor: "transparent"
    textColor: "{colors.on-pass-dim}"
    rounded: "{rounded.base}"
    padding: "0 12px"
    height: "36px"
  filter-chip-pressed:
    backgroundColor: "{colors.on-pass}"
    textColor: "{colors.pass}"
---

# Design System: CloudKitchen Pro

## Overview

**Creative North Star: "The Ticket Rail"**

The app is a kitchen pass. The ground is a charcoal pass with brushed-steel rails; the content is off-white thermal paper: dockets clipped to the rail, and larger paper sheets for the prep list, forms and recipe detail. Everything printed on a docket is data, so it is set in a receipt mono; everything the cook operates (chrome, headings, forms, buttons) is set in a condensed workhorse sans. One fire red does the shouting: primary actions, stamps, urgency. Green appears only as a "have it" tick.

Density is working-kitchen: tight uppercase labels, dashed rule lines between rows, tabular numbers, no decorative imagery. Depth comes from paper lifting off charcoal with real drop shadows, never from tinted cards or glass. The system refuses the SaaS sidebar-plus-white-cards dashboard: there is a top bar, a rail, and paper.

**Key Characteristics:**
- Two materials only: charcoal pass (dark, `color-scheme: dark`) and paper (light, `color-scheme: light`).
- Dockets with a zig-zag torn bottom, a steel clip at the top, and a rubber stamp.
- Archivo at condensed widths for all UI; Martian Mono for printed data.
- A single fire red; green reserved for stock ticks; amber only for "soon".
- Corners stay square-ish: 2px everywhere, 3px for stamps and rail.

## Colors

A charcoal-and-paper palette with one fire red and two status inks.

### Primary
- **Pass Fire** (fire): primary action buttons on charcoal, the active nav underline, the "Pro" in the wordmark, focus rings, text selection on charcoal.
- **Stamp Red** (fire-ink): fire on paper. The darker value exists so red text and stamp borders on paper pass AA; use it for stamps, error text, danger buttons, step numbers and strike-through on paper.
- **Flare** (fire-hover): hover state of the fire button only.

### Secondary
- **Ticket Green** (tick): the "in stock" tick on docket and recipe ingredient lines, the "Ready" stamp, and the "ok" status word. Nothing else.
- **Heat-Lamp Amber** (amber): the "soon" status word on the prep list. Nothing else.

### Neutral
- **Pass Charcoal** (pass): the app ground.
- **Pass Deep** (pass-deep): the sticky top bar and the search field well.
- **Pass Seam** (pass-line): hairline borders on charcoal (top bar seam, chips, empty states, role badge).
- **Steel** (steel, steel-hi, steel-lo): the rail bar (steel with a steel-hi top highlight), the docket clip and scrollbar thumb (steel-lo), steel-button borders.
- **Chalk** (on-pass) and **Chalk Dim** (on-pass-dim): text on charcoal, primary and secondary.
- **Thermal Paper** (paper): dockets, sheets, the recipe ticket. **Paper Shade** (paper-2): table row hover and bar-chart tracks on paper.
- **Paper Rule** (paper-line): dashed row rules and hairline borders on paper.
- **Ink** (ink) and **Ink Dim** (ink-dim): text on paper, primary and secondary; ink also fills the solid 2px rules under sheet titles and table heads.

### Named Rules
**The One Fire Rule.** Fire red is the only chromatic accent. On charcoal it is `fire`; on paper it is always `fire-ink`.

**The Tick Is Earned Rule.** Green means "you have this in stock" and nothing else. It never decorates.

## Typography

**Display Font:** Archivo Variable (with system-ui, sans-serif), width axis 70–100%
**Body Font:** Archivo Variable at 100% width
**Label/Mono Font:** Martian Mono Variable (with ui-monospace, Menlo, monospace), width axis 80–92%

**Character:** a condensed grotesque that reads like kitchen signage, paired with a receipt mono that reads like a ticket printer. The width axis, not a second family, carries hierarchy.

### Hierarchy
- **Display** (700, clamp(2.2rem, 4.5vw, 3.6rem), 1.1, width 70%): the sign-in headline only. The recipe ticket title uses an uppercase variant at clamp(2rem, 4vw, 3rem), width 72%.
- **Headline** (700, 2rem, 1.1, width 78%): page titles (`h1`). `h2` is 1.25rem.
- **Title** (800, 0.95rem, 0.06em tracking, uppercase, width 75%): paper sheet titles, sitting on a 2px ink rule.
- **Body** (400, 15px, 1.5): running text; intro lines cap at 60ch, recipe steps at 65ch.
- **Label** (700, 0.75–0.85rem, 0.06–0.1em tracking, uppercase, width 75–85%): form field labels, table heads, fact labels, section titles on charcoal.
- **Docket** (mono 400, 0.78rem, 1.6, width 92%): docket body lines; docket titles are mono 800 0.95rem uppercase at width 85%; docket meta is 0.68rem uppercase at 0.06em tracking in ink-dim.
- **Stamp / Status** (mono 700–800, 0.7–0.72rem, 0.08–0.1em tracking, uppercase): stamps and table status words.

### Named Rules
**The Printed Data Rule.** If the printer would have printed it (docket lines, quantities, stamps, status words, step numbers, counts labels), it is mono. If the cook operates it, it is Archivo.

**The Width Axis Rule.** Hierarchy is set by condensing Archivo (70–90%), not by adding families or weights beyond 400–800.

## Layout

Content sits in a centred column `min(1240px, 100% - 48px)` with 32px top and 64px bottom padding, under a sticky top bar (wordmark, three text tabs, user and sign-out). Page heads are a flex row: title and one-line intro left, the primary fire action right, wrapping on narrow screens.

The rail is the signature layout: a 14px steel bar, then a single horizontal row of dockets that scrolls sideways (`grid-auto-flow: column`, columns 220–250px, 24px gap, proximity scroll-snap). The pass and the Recipes page use the same rail; dockets hang from it with a -5px overlap so the clip appears to grip the bar. Below the rail on the pass, paper sheets sit in a two-column grid that collapses to one column under 900px.

Spacing follows a fixed 4px-based scale (s1–s8: 4, 8, 12, 16, 24, 32, 48, 64). Section breaks use s7 (48px). At 720px the top-bar nav drops to its own scrolling row and the user name and button label hide; at 760px tables reflow into stacked grid rows.

## Elevation & Depth

Paper is lifted, charcoal is flat. Every paper object casts a real, slightly heavy shadow onto the pass; nothing on charcoal is raised except the rail itself. Dockets use `filter: drop-shadow` rather than `box-shadow` so the shadow follows the torn edge.

### Shadow Vocabulary
- **Docket drop** (`filter: drop-shadow(0 8px 10px rgb(0 0 0 / 0.35)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.3))`): every docket.
- **Sheet lift** (`box-shadow: 0 10px 18px -6px rgb(0 0 0 / 0.45), 0 2px 4px rgb(0 0 0 / 0.25)`): rectangular paper sheets.
- **Ticket drop** (`filter: drop-shadow(0 14px 18px rgb(0 0 0 / 0.4))`): the large recipe ticket.
- **Rail** (`box-shadow: 0 3px 6px rgb(0 0 0 / 0.45)`): the steel bar.

### Named Rules
**The Paper Lifts Rule.** Only paper and steel cast shadows. Charcoal surfaces (top bar, search well, chips, empty states) are separated by 1px pass-line hairlines instead.

## Shapes

Near-square everywhere: 2px radius on buttons, inputs, sheets, chips and badges; 3px on stamps and the rail. Nothing exceeds 3px except two steel pieces of hardware (the docket clip's rounded underside and the wordmark hook). The recurring silhouette is the torn docket: a zig-zag bottom cut with a conic-gradient mask (7px teeth on dockets, 9px on the recipe ticket). Rows on paper are divided by 1px dashed paper-line rules; headings on paper sit on solid 2px ink rules.

## Components

### Buttons
Square, condensed, confident.
- **Shape:** 2px radius, 40px minimum height, 0 16px padding, Archivo 650 at 0.9rem and 90% width, optional 16px stroke icon before the label.
- **Fire:** fire fill, white text; the one primary action per view ("New recipe", "Sign in", "Hang it on the rail"). Hover lightens to fire-hover.
- **Steel:** transparent on charcoal with a steel-lo border; hover raises the border to steel and fills pass-line.
- **Ink / Line / Danger:** the on-paper set. Ink is a solid ink fill; Line is a paper-line outline with ink text; Danger is a paper-line outline with fire-ink text that tints to a pale red on hover.
- **Focus:** 2px fire outline at 2px offset (global). Transitions are 150ms colour only.

### Chips
- **Style:** meal-type filters on the Recipes page; 36px tall, transparent with a pass-line border, chalk-dim text.
- **State:** pressed (`aria-pressed`) inverts to a chalk fill with charcoal text. On paper, the equivalent is a segmented control whose pressed segment fills with ink.

### Cards / Containers
- **Corner Style:** 2px.
- **Background:** thermal paper on charcoal.
- **Shadow Strategy:** Sheet lift (see Elevation).
- **Border:** none; the sheet title carries a 2px ink underline instead.
- **Internal Padding:** 24px (32px on form and ticket pages).

### Inputs / Fields
- **Style:** white field on paper, 1px paper-line border with a 2px ink-dim bottom edge, 2px radius, 40px tall. Labels sit above in the uppercase Label style.
- **Focus:** border goes ink with a 2px translucent fire halo (`0 0 0 2px rgb(214 69 43 / 0.35)`).
- **Error / Disabled:** invalid touched fields take a fire-ink border with fire-ink error text below; disabled buttons drop to 50% opacity. On charcoal, the search field is a pass-deep well with a pass-line border that brightens to steel on focus.

### Navigation
- **Style:** pass-deep sticky bar with a pass-line bottom seam. Wordmark in Archivo 800 at 70% width, uppercase, with "Pro" in fire beside a small steel hook.
- **Tabs:** Archivo 600 at 90% width in chalk-dim; hover goes chalk; active goes chalk with a 2px fire underline.
- **Mobile:** under 720px the tabs move to a full-width horizontally scrolling row.

### Docket (signature)
A paper ticket clipped to the rail. A steel-lo clip (34x8px) sits at the top centre; a meta line in small uppercase mono splits left and right above a dashed rule (on the Recipes rail: meal type left, prep time right; on the pass: stock count left, ticket number right); the title follows in mono 800 uppercase; then ingredient lines, each prefixed by a printed mark (a green tick when in stock, a dim dot when not); a "+N more" line; and the stamp. Hung dockets cycle a slight tilt (-0.6deg, 0.9deg, -0.3deg by position) so the rail reads as hand-hung; standalone dockets (sign-in, 404) sit square. Hover drops the docket 3px over 200ms. Dockets swing onto the rail on load (900ms, staggered 70ms, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`) when reduced motion is not requested.

### Stamp
A rubber stamp in mono 800 uppercase, 2px currentColor border, 3px radius, rotated -4deg and multiplied onto the paper. Fire-ink for coverage percentages, tick green for "Ready", ink-dim for 0%.

## Do's and Don'ts

### Do:
- **Do** put every list of recipes on the steel rail as dockets in one horizontally scrolling row.
- **Do** use `fire-ink` (#b8361f), never `fire`, for red text or strokes on paper.
- **Do** set printed data in Martian Mono and operable UI in condensed Archivo.
- **Do** separate rows on paper with 1px dashed paper-line rules and head sections with a 2px ink rule.
- **Do** keep one fire button per view; secondary actions are steel on charcoal or line/ink on paper.
- **Do** wrap entrance motion in `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** use a radius above 3px on anything but steel hardware.
- **Don't** introduce a second accent hue; green and amber are status inks, not decoration.
- **Don't** build a sidebar-plus-white-cards dashboard; the frame is a top bar, a rail, and paper.
- **Don't** use icon fonts; icons are inline 24px-grid stroke SVGs at 2px stroke, sized 1em or 16px.
- **Don't** put shadows on charcoal surfaces; only paper and steel lift.
