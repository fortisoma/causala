# CAUSALA Colour & Visual Identity System

**Status:** Engineering specification — proposed refinement; existing palette retained.  
**Date:** 26 December 2026  
**Applies to:** CAUSALA website, behavioural-loop interactions and future digital products.

## Objective

Make the existing CAUSALA colour identity more deliberate and consistent without replacing its recognisable palette or adding decorative colour complexity. Colour should support hierarchy, orientation, evidence communication and interaction. It must never carry meaning by itself.

This document records the colours currently implemented in `index.html`. It does not claim that the palette has received final brand approval or that every possible rendered combination has passed accessibility review.

## Existing brand palette

| Token / value | Current role | Intended use |
|---|---|---|
| `--night #17151d` | Primary dark | Hero, behavioural-loop section, evidence section, footer |
| `--night2 #211e29` | Raised dark | Diagram centre and dark interactive surfaces |
| `--paper #f5f2ed` | Primary light | Main editorial canvas |
| `--paper2 #ebe6df` | Secondary light | Warm section transitions |
| `--white #fffdfa` | Raised light | Personal and Organisations cards |
| `--ink #26232d` | Primary text | Light-surface text and focus indicators |
| `--muted #625d66` | Supporting text | Body copy on light surfaces |
| `--lime #d7f36a` | Signature accent | Primary actions, key markers, active loop states |
| `--coral #fa806d` | Human accent | Selected editorial emphasis and focus on dark surfaces |
| `--lav #b7a6dc` | Atmospheric accent | Hero field and original causal-field artwork |

Additional derived colours already present in the stylesheet include `#6a6060`, `#795248`, `#a06d61`, `#4d5b2c`, `#56613a`, and `#e4ded5`. These should be consolidated into documented semantic tokens during a later implementation pass, after each rendered use has been checked. Do not replace them mechanically: some are chosen for contrast on specific surfaces.

## Hierarchy and usage rules

1. **Night and paper establish the composition.** Alternate dark and warm editorial sections to create pace. Avoid turning every section into a dark dashboard or every card into a bordered panel.
2. **Lime is the signature, not a fill colour for everything.** Reserve its strongest use for primary actions, selected loop controls, key diagram markers and a small number of meaningful transitions.
3. **Coral adds human emphasis.** Use sparingly for focus indicators on dark surfaces, selected editorial emphasis and reflective prompts. Do not use it as a generic warning state.
4. **Lavender is atmospheric.** Keep it primarily in the causal-field artwork and restrained hero lighting. Do not use it as an additional competing call-to-action colour.
5. **Neutral text carries the explanation.** Supporting text must remain readable without relying on accent colour. Use the appropriate light- or dark-surface text token.
6. **Colour is never the sole carrier of state.** Active loop selection must also be expressed through visible text, shape/border treatment and programmatic state such as `aria-pressed`.
7. **No arbitrary five-colour loop coding yet.** The five loops are conceptual reflection models. A unique hue per loop could imply validated categories or fixed taxonomies. Keep the shared lime selection treatment until a documented information-architecture and usability review justifies another approach.

## Accessibility requirements

- Normal text: target WCAG 2.2 AA contrast of at least 4.5:1.
- Large text: at least 3:1 where the WCAG large-text definition applies.
- Meaningful non-text controls and focus indicators: at least 3:1 against adjacent colours where required.
- Check the actual rendered foreground and background, including opacity, gradients, pseudo-elements, overlays and image detail. A token-pair calculation alone is insufficient where the background is composited.
- Never infer a passing contrast result from a Lighthouse or axe score alone.
- Keep text legible in forced-colours/high-contrast settings and do not suppress user-agent focus treatment without an equivalent.
- Retain reduced-motion behaviour independently of colour and animation styling.

## Verification plan

Before changing the live palette:

1. Inventory every colour declaration and map each to a semantic role and actual component.
2. Consolidate only genuinely equivalent values into CSS custom properties; preserve component-specific contrast choices.
3. Extend browser tests to sample key text, button, active/inactive loop, focus, border and icon combinations on both light and dark surfaces.
4. Add rendered-background checks for the hero gradient and other composited surfaces; retain manual-review findings where automated sampling cannot establish the true background.
5. Capture desktop and mobile screenshots at representative viewport sizes and compare them with the existing approved direction.
6. Test keyboard, touch, reduced motion, forced colours and screen-reader state announcements after any interaction-colour changes.
7. Record measured contrast ratios and evidence in `CAUSALA-ACCESSIBILITY-REVIEW.md`.

## Current known evidence and limitations

The accessibility review records sampled contrast combinations, including supporting text on light surfaces, focus indicators on dark and lime surfaces, and large editorial accent text. The browser suite also checks representative contrast samples and zero axe-detected violations at 1440px and 390px.

However, axe retains incomplete contrast candidates for gradients, pseudo-elements and decorative backgrounds. Manual sampling, screen-reader testing, actual 200% zoom/text resizing, broader device/browser coverage and production-host verification remain open. The existing Lighthouse 100 scores are local static-server lab results, not a declaration of complete accessibility or production readiness.

## Change control

This specification does not authorise a palette replacement, a new colour for each behavioural loop, or a visual redesign. Any later colour change must include:

- the reason and component scope;
- before/after screenshots at desktop and mobile sizes;
- measured contrast evidence for affected states;
- keyboard/touch and reduced-motion regression results;
- updated accessibility documentation;
- successful CI on the resulting commit.

**Design principle:** preserve the distinctive CAUSALA palette; increase precision in its application rather than increasing the number of colours.
