# CAUSALA Accessibility Review

**Review date:** 26 December 2026  
**Initial accessibility review commit:** `019b0595923091fd459df7ce240c6ad9dcf71748`
**Latest verified engineering checkpoint:** `e1f53ffdd47faf6904167aedf48f1183be0a908f`  
**Status:** In progress — automated checks pass; manual assistive-technology review remains open.

## Scope

This checkpoint covers the static CAUSALA page and its interactive behavioural-loop experience.

Automated checks include:

- Playwright with Chromium.
- axe-core 4.14.1 using the WCAG 2.0 A/AA, WCAG 2.1 A/AA and WCAG 2.2 AA rule tags.
- axe scans at 1440px desktop and 390px mobile widths.
- Responsive overflow checks at 1440px, 1024px, 768px, 720px, 390px, 360px and 320px. The 720 CSS-pixel viewport is a reflow proxy for a 1440px desktop at 200% browser zoom; it is not a substitute for testing browser zoom on an actual browser.
- Keyboard-first focus checks, including skip-link order and visible focus indicators.
- Reduced-motion computed-style checks.
- Landmark and accessible-group checks.
- Mobile navigation open, Escape close, focus restoration and link-close checks.
- Mobile behavioural-loop diagram geometry check to ensure its five controls do not overlap the central CAUSALA label.
- Full-page desktop and mobile screenshot capture and visual inspection.
- Verification that every in-page anchor resolves to an existing element.
- Verification that local image and favicon assets return HTTP 200 in Chromium.

## Automated result

Both push and pull-request workflows passed on the reviewed commit:

- Push workflow: [51873250284](https://github.com/fortisoma/causala/actions/runs/51873250284)
- Pull-request workflow: [51873254635](https://github.com/fortisoma/causala/actions/runs/51873254635)

The axe WCAG scans reported **zero automated violations** at both tested viewport sizes.

The browser artifact also contains `axe-accessibility-review.json`, which preserves axe's incomplete/manual-review candidates. The remaining candidates are colour-contrast checks where axe cannot determine the effective background reliably because of the hero's gradients, pseudo-elements, decorative artwork or short decorative content. They are not confirmed failures, but they are not silently treated as passed either.

The mobile centre-label overlap candidate was separately checked through element geometry and native-size screenshot inspection; the central CAUSALA label remains unobstructed by the five controls.

## Contrast samples

The following foreground/background combinations were checked against the applicable WCAG text or non-text threshold:

| Foreground | Background | Ratio | Intended use |
|---|---|---:|---|
| `#6a6060` | `#f5f2ed` | 5.44:1 | Light-section eyebrow |
| `#795248` | `#f5f2ed` | 6.04:1 | Intro and small accent labels |
| `#625d66` | `#f5f2ed` | 5.74:1 | Supporting body copy |
| `#625d66` | `#e4ded5` | 4.79:1 | Boundary-section body copy |
| `#795248` | `#fffdfa` | 6.64:1 | Pathway labels |
| `#6d6569` | `#fffdfa` | 5.57:1 | Pathway maturity labels |
| `#fa806d` | `#17151d` | 7.21:1 | Focus indicator on dark surfaces |
| `#26232d` | `#d7f36a` | 12.43:1 | Focus indicator on lime surface |
| `#a06d61` | `#f5f2ed` | 3.87:1 | Large editorial heading accent |

The large-heading accent is used at a size that qualifies for the 3:1 large-text threshold. Small supporting text uses the darker revised colours.

White metadata text at 55% opacity measures 6.15:1 against the base dark surface. At the strongest lavender gradient stop used in the hero, the same treatment is approximately 5.16:1. The brand caption opacity was raised to 62% to increase its margin over that gradient.

These are sampled combinations, not a substitute for checking every rendered text/background pair at its actual location.

## Implemented remediations

- Corrected reduced-motion CSS specificity so reveal content remains visible and does not translate when reduced motion is requested.
- Increased contrast for small text on light surfaces and for metadata on dark surfaces.
- Added high-contrast focus indicators appropriate to light and dark surfaces.
- Corrected the header brand link's accessible name.
- Marked decorative brand and menu symbols as hidden from assistive technology.
- Exposed the loop toggle controls as a named group.
- Added a CSS-drawn mobile menu icon to avoid exposing a decorative Unicode glyph as a label.
- Preserved visible section content, original visual identity and responsive composition.



## Lighthouse baseline

Lighthouse 12.8.2 now runs in both push and pull-request CI workflows against a local static-server preview. The job retains the full Lighthouse JSON report and a compact metrics summary as CI artifacts.

Latest verified pull-request run on the current checkpoint: [51876077611](https://github.com/fortisoma/causala/actions/runs/51876077611).

| Lighthouse category | Result |
|---|---:|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

Lab metrics from this local preview:

| Metric | Result |
|---|---:|
| First Contentful Paint | 197 ms |
| Largest Contentful Paint | 197 ms |
| Cumulative Layout Shift | 0.031 |
| Total Blocking Time | 0 ms |
| Speed Index | 222 ms |

The first Lighthouse pass identified a deprecated explicit `overflow: visible` declaration on the hero image. That declaration was removed, after which the Best Practices score rose from 82 to 100 and the deprecated-API audit cleared. CI now enforces minimum category scores of 90 for Performance and 95 for Accessibility, Best Practices and SEO.

**Important measurement boundary:** these are lab results from a local static server, not field Core Web Vitals. The local server does not model production CDN caching, compression, TLS, geographic latency or real-user devices. Lighthouse flags a cache-policy opportunity and document-latency savings in this local environment; these must be reassessed against the actual production host/CDN before launch.

## Subsequent site-integrity checkpoint

A source review found that the footer labelled an in-page navigation link **“Enquiries”**, although no actual enquiry/contact channel is currently implemented. This wording could reasonably imply a service that does not exist. It has been changed to **“Next step”**; the site continues to disclose that products and programmes are in development.

The browser suite now checks every in-page anchor against the rendered document and verifies that local image/favicon assets return HTTP 200. It also asserts that the footer does not advertise a live enquiry channel.

Both CI workflows passed after these changes:
- Push run [51873642404](https://github.com/fortisoma/causala/actions/runs/51873642404): static and Chromium jobs successful.
- Pull-request run [51873647822](https://github.com/fortisoma/causala/actions/runs/51873647822): static and Chromium jobs successful.

This is a site-integrity improvement, not closure of the outstanding manual accessibility, performance, security or contact-route release gates.



## Latest automated checkpoint — 26 December 2026

The responsive suite now includes 720 CSS pixels as an explicit 200%-zoom reflow proxy for a 1440px desktop viewport. The 320px narrow viewport remains in the test matrix. All seven viewport widths passed without horizontal document overflow.

The earlier checkpoint above was superseded by commit `428ec819ad7ca7cec67d619eb64e800b83cf3a84`:
- Pull-request run [51876077611](https://github.com/fortisoma/causala/actions/runs/51876077611): static checks, Chromium checks and Lighthouse passed; audit artifacts uploaded.
- Push run [51876072818](https://github.com/fortisoma/causala/actions/runs/51876072818): static checks, Chromium checks and Lighthouse passed.

The current run's retained Lighthouse summary reports Performance 100, Accessibility 100, Best Practices 100 and SEO 100. FCP and LCP were each 197 ms, CLS 0.031, TBT 0 ms and Speed Index 222 ms in the local static-server lab. Lighthouse also flags one cache-policy resource and an estimated 27 KiB document-latency opportunity in this local setup; production CDN/cache behaviour remains unverified.

The 720px test is explicitly a viewport/reflow proxy. Actual 200% browser zoom and text-only resizing remain manual checks. No screen-reader testing has been claimed or inferred from these CI results.

## Reproducible test dependencies — 26 December 2026

The browser-test toolchain now has a committed npm lockfile:
- `package-lock.json` uses lockfile version 3 and records 205 package entries.
- Its root direct dependencies match the exact versions in `package.json`: axe-core 4.14.1, chrome-launcher 1.2.0, Lighthouse 12.8.2 and Playwright 1.56.1.
- CI now installs with `npm ci --ignore-scripts --no-audit --no-fund`; it no longer generates a lockfile during the workflow.
- Pull-request workflow [51877036450](https://github.com/fortisoma/causala/actions/runs/51877036450) passed static quality, strict lockfile-based dependency installation, Chromium installation, real-browser checks, Lighthouse and artifact upload.

The lockfile improves reproducibility; it does not constitute a dependency vulnerability audit. Automated npm audit is disabled in the CI install and remains a separate security-review item.

## Latest lockfile-backed Lighthouse baseline — 26 December 2026

Pull-request run [51876933342](https://github.com/fortisoma/causala/actions/runs/51876933342) completed all jobs successfully using the committed lockfile and strict `npm ci` workflow.

| Lighthouse category | Result |
|---|---:|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

Lab metrics from this local static-server run: FCP 174.5 ms, LCP 174.5 ms, CLS 0.019, TBT 0 ms and Speed Index 191 ms. The report still identifies one cache-policy resource and a 27 KiB document-latency opportunity in the local environment. Production hosting/CDN behaviour and field Core Web Vitals remain unverified.

The matching axe artifact continues to report zero automated violations at 1440px and 390px. It retains incomplete colour-contrast candidates where gradients, pseudo-elements or decorative-only content prevent reliable automated background determination. The mobile centre-label candidate is not a confirmed failure; the native-size 390px screenshot shows the CAUSALA centre label visually unobstructed by the five loop controls. This visual inspection does not replace manual foreground/background sampling or assistive-technology testing.

## Manual assistive-technology test protocol

**Execution status: not yet performed.** The following protocol is prepared for a human tester; automated axe and Lighthouse scores do not constitute screen-reader testing.

### NVDA with Chrome or Firefox (Windows)

1. Start NVDA, load the page from the top, and use screen-reader browse mode.
2. Confirm the document title and English language are announced.
3. Use landmark navigation to find banner, the named main navigation, main content and contentinfo.
4. Use heading navigation. Confirm headings are meaningful, sequentially understandable and not skipped solely for visual styling.
5. Navigate links and buttons by their screen-reader lists. Confirm the brand link names, skip link, menu button state and each loop control have useful names.
6. Activate the skip link and confirm focus/content moves to the main region.
7. Open and close the mobile navigation at a narrow viewport. Confirm expanded/collapsed state is announced and Escape returns focus to the menu button.
8. Operate the five behavioural-loop controls with keyboard only. Confirm selected state and the live status announcement communicate the selected loop without repetitive or confusing speech.
9. Check that decorative SVG/artwork is not announced as meaningful content, and that meaningful content is not hidden.
10. Record browser, NVDA version, operating system, date, each result and any unexpected speech/focus behaviour.

### VoiceOver with Safari (macOS and iOS)

1. Repeat the title, language, landmark, heading and link/button checks using VoiceOver navigation.
2. On iOS, test the menu and five loop controls with touch exploration and swipe navigation.
3. Confirm touch targets can be activated without accidentally triggering adjacent loop controls.
4. Confirm focus order follows the visual and reading order and that dynamic loop changes are announced once, clearly.
5. Record device model, OS/Safari/VoiceOver versions, date and findings.

### 200% text resizing and browser zoom

- At 200% browser zoom, verify no text is clipped, obscured or lost; controls remain available; navigation remains usable; and there is no two-dimensional scrolling for ordinary page content.
- Separately increase text size to 200% without relying on browser zoom where the platform supports text-only resizing. Check paragraphs, labels, navigation, buttons and status messages.
- The 720 CSS-pixel Playwright viewport is only an automated reflow proxy. It cannot verify native browser zoom, text-only resizing, operating-system text scaling or assistive-technology magnification.

Use this record for each manual pass:

| Field | Record |
|---|---|
| Tester and date | Pending |
| OS/device | Pending |
| Browser and version | Pending |
| Screen reader and version | Pending |
| Keyboard/touch-only pass | Pending |
| Landmarks, headings and names | Pending |
| Loop state and announcements | Pending |
| Zoom/text resize/reflow | Pending |
| Defects and evidence | Pending |
| Outcome | Not yet tested |

## Outstanding manual work

The following items remain open and must be completed before claiming WCAG 2.2 AA conformance:

1. Screen-reader testing with at least one desktop combination (for example, NVDA with Chrome or Firefox) and one mobile combination (for example, VoiceOver with Safari on iOS).
2. Manual contrast review of the hero, navigation and artwork-adjacent text where gradients and pseudo-elements prevent axe from determining the background. Record actual foreground/background samples and ratios.
3. Review text resizing, 200% zoom, reflow and target spacing on real devices.
4. Broader browser/device testing beyond the current Chromium suite.
5. Lighthouse performance and Core Web Vitals assessment.
6. Security review and verification of the contact, privacy and legal foundations.

## Governance

This is an engineering checkpoint, not a conformance certificate or release approval. The pull request remains draft. No merge or deployment is authorised by this report.


## Latest contrast-evidence checkpoint — 26 December 2026

The contrast evidence-export implementation is committed at `383c463cc24a3928f60ae7d530efbaf7cd44cd3e`. Both workflows completed successfully:

- Push run [51878088953](https://github.com/fortisoma/causala/actions/runs/51878088953): static website quality and Chromium browser quality passed.
- Pull-request run [51878094833](https://github.com/fortisoma/causala/actions/runs/51878094833): static website quality and Chromium browser quality passed.
- PR artifact: `causala-browser-and-lighthouse-audit` (artifact ID `17883799617`).

The browser suite exported 27 explicit foreground/background contrast samples to `contrast-samples.json`. All 27 measured ratios meet the configured 4.5:1 text threshold. The lowest measured ratio is 4.79:1 (boundary-section body copy); the highest is 18.08:1 (white text on the dark CTA button). The primary lime action measures 14.57:1; the active loop index measures 10.25:1 and active loop name 12.72:1. These are the exact sampled DOM combinations from this run, not an exhaustive scan of every rendered text element or every composited gradient position.

The axe report contains zero confirmed automated violations at 1440px and 390px. It still retains incomplete colour-contrast candidates for the hero, brand/navigation and artwork-adjacent elements where gradients, pseudo-elements, decorative content or partial occlusion prevent reliable automated background calculation. Those candidates remain manual-review work and are not counted as passed.

Lighthouse 12.8.2 on the local static-server preview reported Performance 100, Accessibility 100, Best Practices 100 and SEO 100. Lab metrics: FCP 121.8 ms, LCP 121.8 ms, CLS 0.021, TBT 0 ms and Speed Index 146 ms. The report still identifies a local cache-policy opportunity and estimated document-latency savings. These results are not field Core Web Vitals and do not verify production hosting/CDN behaviour.

**Status boundary:** this checkpoint verifies the test implementation and the 27 recorded contrast samples. It does not close manual hero/navigation contrast review, screen-reader testing, actual 200% zoom/text resizing, broader device/browser review, security review or production verification. WCAG 2.2 AA conformance is not claimed.


## Behavioural-model language and interaction checkpoint — 26 December 2026

A content review identified that the former label "Victim Loop" risked implying personal blame or a fixed identity, particularly where the accompanying description explicitly acknowledged repeated setbacks, limited options and unfair treatment. The public-facing label is now **Constrained Agency Loop** (short diagram/tab label: **Agency**). Its revised description distinguishes genuine external constraints from the possibility that some choices or sources of support may remain; its reflection prompt asks what is outside a person's control, what may be influenced and what support could widen their options. This is a language and model-framing refinement, not a claim that the loop is a validated psychological construct.

The browser suite now checks all five loop selections against their expected titles, selected-state semantics and live announcements, and verifies that each selection supplies a description, reflection prompt, possible trigger, short-term function, possible cost and small experiment. The change also protects against the former "Victim Loop" label returning unnoticed. Verification completed on commit `2c4626aa6d84dc4455ac45e53374d3be28d93cdb`: both push run [51881649260](https://github.com/fortisoma/causala/actions/runs/51881649260) and pull-request run [51881655421](https://github.com/fortisoma/causala/actions/runs/51881655421) passed static website quality, Chromium browser checks, Lighthouse and audit-artifact upload. The browser suite confirmed all five titles, selected states, live announcements and supporting content. The content refinement is therefore verified as implemented and regression-tested; it does not validate the behavioural models as psychological instruments.


## Latest verified content and accessibility automation checkpoint — 26 December 2026

Commit: `2c4626aa6d84dc4455ac45e53374d3be28d93cdb`.

Both complete workflows passed:
- Push run [51881649260](https://github.com/fortisoma/causala/actions/runs/51881649260).
- Pull-request run [51881655421](https://github.com/fortisoma/causala/actions/runs/51881655421).

Each workflow passed static website quality, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload. The stale static-test assertion for the former "Victim Loop" wording was corrected; the new Constrained Agency Loop wording is now covered by both static and browser regression checks.

The push-run browser artifact (`causala-browser-and-lighthouse-audit`, artifact ID `17886320382`) was downloaded and inspected. It contains desktop/mobile screenshots, `contrast-samples.json`, `axe-accessibility-review.json` and the full Lighthouse report/summary.

### Measured contrast samples

The exported evidence contains 27 explicit foreground/background combinations. All 27 meet the configured 4.5:1 text threshold:
- Lowest: 4.79:1 (boundary-section supporting/body text).
- Highest: 18.08:1 (white text on the dark CTA button).
- Primary lime action: 14.57:1.
- Active loop index: 10.25:1.
- Active loop name: 12.72:1.

These are computed from the sampled element foreground and selected surface background. They do not constitute an exhaustive audit of all rendered text or of every composited position over gradients and artwork.

### axe and manual-review boundary

The axe WCAG 2.0/2.1/2.2 A/AA scans again reported zero confirmed automated violations at 1440px and 390px. The exported reports retain incomplete colour-contrast candidates in the brand/navigation and hero areas, and the mobile diagram centre-label candidate where overlapping artwork prevents axe from determining the effective background. These are not confirmed failures, but they remain open for human review. The screenshots were inspected at their captured 1440px desktop and 390px mobile dimensions; the central mobile CAUSALA label remains visually unobstructed.

### Latest Lighthouse lab result

Lighthouse 12.8.2, local static-server preview:
| Category | Result |
|---|---:|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

| Metric | Result |
|---|---:|
| First Contentful Paint | 163.9 ms |
| Largest Contentful Paint | 163.9 ms |
| Cumulative Layout Shift | 0.031 |
| Total Blocking Time | 0 ms |
| Speed Index | 183 ms |

These are local lab measurements, not field Core Web Vitals. The report retains local cache-policy and document-latency observations; production hosting/CDN behaviour remains unverified.

### Remaining release gates

Manual hero/navigation contrast review, desktop and mobile screen-reader testing, actual 200% browser zoom and text-only resizing, real-device target-spacing review, broader browser coverage, dependency/security review, production hosting verification and real contact/privacy/legal foundations remain open. No WCAG 2.2 AA conformance or release approval is claimed.


## Non-text control-boundary contrast checkpoint — 26 December 2026

Manual review of the rendered hero and interactive loop controls identified that the original translucent outlines were visually weak against their surfaces. The secondary hero action border measured approximately 2.9:1 against a sampled brighter hero-gradient background; inactive loop-node and loop-tab outlines were also below the 3:1 non-text benchmark. These boundaries help users identify the interactive controls, so they were strengthened without changing the underlying colour palette.

The CSS now uses a 45% white border on:
- the secondary hero action;
- inactive loop diagram controls;
- inactive loop tabs.

The browser suite exports separate non-text contrast samples and enforces a 3:1 minimum. The successful push-run artifact (`17886430770`) records:

| Interactive boundary | Sampled background | Measured ratio | Minimum |
|---|---|---:|---:|
| Secondary hero action over sampled gradient surface | `rgb(42, 30, 36)` | 4.34:1 | 3:1 |
| Inactive loop diagram control | `rgb(36, 33, 44)` | 4.32:1 | 3:1 |
| Inactive loop tab | `rgb(23, 21, 29)` | 4.51:1 | 3:1 |

The original 27 text samples remain unchanged and continue to pass the configured 4.5:1 threshold (range 4.79:1–18.08:1). The artifact now keeps the two evidence classes separate: `samples` for text contrast and `nonTextSamples` for control boundaries.

The contrast-boundary code and CSS passed both complete workflows on commit `e323591ba5e089437e752e0059a095abfee3a783`:
- Push run [51882035709](https://github.com/fortisoma/causala/actions/runs/51882035709).
- Pull-request run [51882037936](https://github.com/fortisoma/causala/actions/runs/51882037936).

Both passed static quality, Chromium real-browser checks, Lighthouse and audit-artifact upload. Lighthouse category scores remained 100 across Performance, Accessibility, Best Practices and SEO. The local static-server lab metrics were FCP/LCP 122.7 ms, CLS 0.031, TBT 0 ms and Speed Index 140 ms. These are lab results, not field Core Web Vitals or production-host verification.

This closes the three measured control-boundary samples only. It does not close manual review of all gradient/artwork text, the complete WCAG 2.2 AA assessment, screen-reader testing, actual 200% zoom/text resizing, broader device/browser testing, security or production release gates.


## Targeted desktop/mobile hero-gradient contrast review — 26 December 2026

The desktop (1440px) and mobile (390px) screenshots from the successful Chromium run were reviewed at their native capture dimensions. For the following samples, the background colour was sampled from the rendered screenshot immediately adjacent to the text; the foreground was composited using the text's CSS colour/opacity and compared with that sampled background.

| Rendered element | Viewport | Sampled background | Foreground treatment | Ratio |
|---|---|---|---|---:|
| Header brand caption | Desktop/mobile | `#17151d` | White at 62% | 7.47:1 |
| Primary navigation links | Desktop | `#17151d` | White at 72% | 9.67:1 |
| Hero headline, white text | Desktop | `#17151d` | White | 18.08:1 |
| Hero headline, lime accent | Desktop | `#17151d` | `#d7f36a` | 14.57:1 |
| Hero supporting copy | Desktop | `rgb(34, 26, 33)` | White at 66% | 7.99:1 |
| Hero supporting copy | Mobile | `#17151d` | White at 66% | 8.28:1 |
| Hero metadata | Desktop | `rgb(40, 29, 35)` | White at 55% | 5.81:1 |
| Hero metadata | Mobile | `rgb(29, 24, 31)` | White at 55% | 6.03:1 |
| Hero artwork label, upper | Desktop/mobile | `rgb(33, 30, 41)` / `rgb(33, 30, 40)` | White at 55% | 5.86:1 |
| Hero artwork label, lower | Desktop/mobile | `rgb(27, 25, 34)` / `#17151d` | White at 55% | 6.04:1 / 6.15:1 |
| Hero artwork label, left | Desktop/mobile | `#17151d` / `rgb(42, 30, 36)` | White at 55% | 6.15:1 / 5.79:1 |
| Coral keyboard focus indicator | Desktop | `rgb(42, 30, 36)` | `#fa806d` | 6.39:1 |
| Header lime CTA boundary | Desktop | `#17151d` | `#d7f36a` at 70% | 7.55:1 |

These selected rendered samples exceed the applicable 4.5:1 text or 3:1 non-text benchmark. This targeted review closes the listed screenshot samples only. It does not establish every possible gradient position, all SVG/artwork details, every browser rendering or full WCAG 2.2 AA conformance. Remaining manual work includes complete review of artwork-adjacent text, actual browser zoom/text resizing, screen-reader testing and broader device/browser assessment.


## Individual loop-state visual and language checkpoint — 26 December 2026

The Playwright Chromium suite now captures each selected loop as a separate desktop artifact and the Constrained Agency state at 390px mobile width. The successful PR run [51882682975](https://github.com/fortisoma/causala/actions/runs/51882682975) uploaded artifact ID `17887025065`, containing:
- `causala-loop-01-approval.png`
- `causala-loop-02-control.png`
- `causala-loop-03-avoidance.png`
- `causala-loop-04-agency.png`
- `causala-loop-04-agency-mobile.png`
- `causala-loop-05-rescuer.png`

The captures were visually reviewed. Each selected state exposes its own title, description, reflection prompt, possible trigger, short-term function, possible cost and small experiment. The Constrained Agency mobile capture preserves the full explanation, prompt and supporting content without horizontal clipping at the tested 390px viewport. This is a screenshot review, not a substitute for testing with screen magnification, touch assistive technology or screen readers.

The diagram caption was changed from "A conceptual sequence · not a universal pathway" to **"Five prompts for reflection · not fixed categories"**. The earlier wording could imply that the five models are sequential stages or a universal taxonomy. Static and Chromium checks now assert the exact revised caption.

The caption refinement passed both complete workflows on commit `046baeaf5008593ec0b1e45ff0f7b616d24384e1`:
- Push run [51882677712](https://github.com/fortisoma/causala/actions/runs/51882677712).
- Pull-request run [51882682975](https://github.com/fortisoma/causala/actions/runs/51882682975).

Both workflows passed static quality, Chromium real-browser checks, Lighthouse and audit-artifact upload. The five loop models remain conceptual prompts, not validated diagnostic, predictive or causal instruments.


## Mobile touch-target checkpoint — 26 December 2026

The mobile Chromium suite now checks that each of the five loop diagram controls, each of the five loop tabs and the mobile navigation trigger has a bounding box of at least 24 × 24 CSS pixels at a 390px viewport. The first run exposed that the menu trigger was below the minimum. The button was corrected to a 44 × 44 CSS-pixel minimum target, with its existing three-line icon centred inside it.

The corrected change passed both full workflows on commit `d8d0f2e1861347c0859d6250043b9b926bd0fc1f`:
- Push run [51883192035](https://github.com/fortisoma/causala/actions/runs/51883192035).
- Pull-request run [51883198619](https://github.com/fortisoma/causala/actions/runs/51883198619).

Both passed static quality, Chromium real-browser checks, Lighthouse and audit-artifact upload. The 24 × 24 check is an automated minimum-size assertion; it does not replace a full WCAG 2.2 target-spacing assessment on real devices or touch assistive-technology testing.


## Forced-colours mode automation checkpoint — 26 December 2026

The page now includes a dedicated `@media (forced-colors: active)` treatment for keyboard focus, skip navigation, buttons and the interactive loop controls. It uses system colours such as `Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `Highlight` and `HighlightText`, rather than relying on the authored plum/lime palette to remain visible when a user has requested a high-contrast colour scheme.

The Chromium browser suite emulates forced-colours mode and verifies that:
- the browser reports forced-colours mode as active;
- the selected and unselected loop controls retain visible system-colour boundaries;
- the selected tab remains distinguishable;
- the secondary hero action retains a visible boundary; and
- keyboard Tab navigation reaches the skip link, whose focus outline uses the system `Highlight` colour.

Both complete workflows passed on commit `a79992c095b60f8934b9f2832dda3117a434cfc3`:
- Push run [51883458464](https://github.com/fortisoma/causala/actions/runs/51883458464).
- Pull-request run [51883461035](https://github.com/fortisoma/causala/actions/runs/51883461035).

Both passed static website quality, Chromium real-browser checks (including the forced-colours emulation assertions), Lighthouse and audit-artifact upload. The latest pull-request artifact is `causala-browser-and-lighthouse-audit` (artifact ID `17886327639`).

The artifact reports zero confirmed automated axe violations at the 1440px and 390px scan widths. Its 27 exported text contrast samples all meet 4.5:1 (4.79:1–18.08:1). Its three exported non-text boundary samples all meet 3:1 (4.32:1–4.51:1). These samples are deliberately bounded evidence, not an exhaustive review of all rendered states or surfaces.

Lighthouse 12.8.2 on the local static-server preview reports Performance 100, Accessibility 100, Best Practices 100 and SEO 100. FCP/LCP were 170.4 ms, CLS 0.031, TBT 0 ms and Speed Index 190 ms. The report continues to flag a local cache-policy resource and a document-latency opportunity; production hosting/CDN behaviour and field Core Web Vitals remain unverified.

**Validation boundary:** Playwright forced-colours emulation verifies the authored CSS and browser behaviour under emulation. It is not a substitute for testing Windows High Contrast on a real Windows device, nor does it establish compatibility with every assistive technology. Actual 200% browser zoom/text-only resizing, desktop/mobile screen-reader testing, broader browser/device review, full manual contrast review, security and production verification remain open. WCAG 2.2 AA conformance is not claimed.


## Isolated keyboard-focus regression and complete verification — 26 December 2026

The keyboard-visible skip-link assertion previously reused the main browser page after the audience-journey navigation checks had changed its URL fragment and focus context. The test now creates a fresh Chromium page, loads the homepage, sends a real Tab keypress and asserts that the skip link is the first keyboard stop with the expected coral focus indicator. This is a test-isolation correction; no website design or user-facing behaviour changed.

The correction was committed as `1a6bd2703feea30353013f723b424ead8b8eb2f5` and passed both complete GitHub Actions workflows:
- Push run [51884705758](https://github.com/fortisoma/causala/actions/runs/51884705758).
- Pull-request run [51884708789](https://github.com/fortisoma/causala/actions/runs/51884708789).

Both runs passed static website quality, locked dependency installation, Chromium installation, all real-browser checks, Lighthouse and audit-artifact upload.

The pull-request artifact (ID `17887038916`) contains desktop and mobile screenshots, all five individual loop-state captures, the axe report, contrast samples and the Lighthouse report. Its measured results are:

| Evidence | Result |
|---|---:|
| Explicit text contrast samples | 33 |
| Lowest sampled text contrast | 4.79:1 |
| Highest sampled text contrast | 18.08:1 |
| Explicit non-text boundary samples | 3 |
| Lowest sampled non-text contrast | 4.32:1 |
| axe confirmed automated violations | 0 at 1440px and 390px |
| Lighthouse Performance | 100 |
| Lighthouse Accessibility | 100 |
| Lighthouse Best Practices | 100 |
| Lighthouse SEO | 100 |
| First Contentful Paint / Largest Contentful Paint | 130.9 ms / 130.9 ms |
| Cumulative Layout Shift | 0.031 |
| Total Blocking Time | 0 ms |
| Speed Index | 150 ms |

The axe artifact retains incomplete colour-contrast candidates for human review (22 targets in the 1440px scan and 17 in the 390px scan), primarily where gradients, pseudo-elements or decorative content prevent axe from determining the effective background. These are not recorded as confirmed violations, but remain manual-review work.

Lighthouse is a local static-server lab result. It does not establish field Core Web Vitals, production CDN/cache behaviour, TLS, geographic performance or hosting response headers. The contrast figures are 33 selected text samples and three selected non-text boundaries, not an exhaustive audit of every element or gradient position.

The test correction closes the current automated keyboard-focus regression. It does not close the manual WCAG 2.2 AA assessment, real desktop/mobile screen-reader testing, actual 200% browser zoom and text-only resizing, broader browser/device review, complete manual contrast review, production security review or release approval. No WCAG 2.2 AA conformance is claimed.


## Documentation and verification checkpoint — 26 December 2026

The isolated keyboard-focus regression correction and the subsequent accessibility/conversion documentation updates are now present on branch head `e1f53ffdd47faf6904167aedf48f1183be0a908f`.

The latest complete workflows on that exact head both passed:
- Push run [51884968410](https://github.com/fortisoma/causala/actions/runs/51884968410).
- Pull-request run [51884973453](https://github.com/fortisoma/causala/actions/runs/51884973453).

The pull-request workflow completed both jobs successfully: static website quality and Chromium browser quality. The browser job includes the locked dependency installation, Chromium browser checks, Lighthouse baseline and audit-artifact upload. The latest pull-request artifact is `causala-browser-and-lighthouse-audit` (artifact ID `17887870391`).

The latest test correction isolates the skip-link keyboard test on a fresh page, sends an actual Tab keypress and verifies the first keyboard stop and coral focus indicator. This corrects test-state contamination from earlier in-page navigation; it does not change the page's design or behaviour.

The branch also now contains `CAUSALA-CONVERSION-AND-TRUST-FOUNDATIONS.md`, which records the current absence of a live product, enquiry endpoint, booking/waitlist, analytics or data-collection flow, and defines the evidence and accountable operational decisions required before any are introduced. This is a design checkpoint, not approval to collect data or launch a service.

**Open gates remain unchanged:** manual screen-reader testing, full manual contrast review, actual 200% browser zoom and text-only resizing, real-device target-spacing review, broader browser/device testing, dependency/security review, production-host verification and accurate legal/privacy/contact foundations. No WCAG 2.2 AA conformance, production security sign-off, merge, deployment or release approval is claimed.


## Superseding current-head verification and artifact review — 26 December 2026

This section supersedes earlier statements above about the latest branch head, Lighthouse version and dependency-audit status.

Latest branch head: `1e0fde98c5f854dddc3c483697c0630004c1551f`. Both complete workflows passed on this exact commit:
- Push: [51886288181](https://github.com/fortisoma/causala/actions/runs/51886288181).
- Pull request: [51886292534](https://github.com/fortisoma/causala/actions/runs/51886292534).

Both workflows passed static website quality, strict `npm ci --ignore-scripts --no-audit --no-fund`, `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload. The PR artifact ID is `17886918984`.

The current artifact was inspected directly. Its Lighthouse 13.9.1 local static-server baseline reports Performance 100, Accessibility 100, Best Practices 100 and SEO 100. FCP 1.15 s, LCP 1.15 s, CLS 0.031, TBT 0 ms and Speed Index 1.16 s. The report identifies an estimated 30 KiB document-latency opportunity. These are lab results; production cache/CDN behaviour and field Core Web Vitals remain unverified.

The current contrast export contains 33 selected text samples (4.79:1–18.08:1) and three selected non-text control-boundary samples (4.32:1–4.51:1, against a 3:1 minimum). These samples are bounded evidence, not an exhaustive review of all text, gradients, artwork or interaction states.

The axe review record reports no confirmed automated violations at 1440px and 390px. It retains 22 desktop and 17 mobile incomplete colour-contrast candidates where gradients, pseudo-elements, decorative content or partial occlusion prevent automated determination. These candidates remain manual-review work; they are neither confirmed failures nor passed checks.

The committed lockfile is v3 with 78 package entries and matches the direct dependencies in `package.json`: axe-core 4.14.1, chrome-launcher 1.2.0, Lighthouse 13.9.1 and Playwright 1.56.1. CI now uses the committed lockfile without regeneration and runs the high-severity npm audit separately after strict installation.

**Outstanding manual work is unchanged:** desktop and mobile screen-reader testing, manual rendered-contrast review of the incomplete candidates, actual 200% browser zoom and text-only resizing, real-device target-spacing review, broader browser/device testing, production hosting/security verification and privacy/legal/contact foundations. No WCAG 2.2 AA conformance, production readiness or release approval is claimed.


## Superseding current-head verification — 26 December 2026

This section supersedes older toolchain, Lighthouse-version and workflow-status references above.

Reviewed branch head: `71a37d72e262380a97e47aad3f4e0d363b271327`.

Both complete current-head workflows passed:
- Push run [51886781181](https://github.com/fortisoma/causala/actions/runs/51886781181).
- Pull-request run [51886785605](https://github.com/fortisoma/causala/actions/runs/51886785605).

The pull-request workflow completed both static website quality and Chromium browser quality jobs successfully. The Chromium job passed strict committed-lockfile installation, `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and artifact upload. The uploaded evidence is artifact [17888525545](https://github.com/fortisoma/causala/actions/runs/51886785605).

The current Lighthouse 13.9.1 local static-server summary reports Performance 100, Accessibility 100, Best Practices 100 and SEO 100. FCP and LCP are each 1.156 seconds, CLS is 0.031, TBT is 0 ms and Speed Index is 1.163 seconds. The local report estimates a 30 KiB document-latency opportunity. These remain lab measurements; production cache/CDN behaviour and field Core Web Vitals are not verified.

The current contrast export records 33 selected text samples (4.79:1–18.08:1) and three selected non-text control boundaries (4.32:1–4.51:1, against a 3:1 threshold). The axe report retains 22 desktop and 17 mobile incomplete contrast candidates where gradients, pseudo-elements, decorative content or partial occlusion prevent reliable automated determination. No confirmed automated violations are reported at 1440px or 390px. Incomplete candidates remain manual review, not passed checks or confirmed failures.

**Manual gates remain open:** desktop and mobile screen-reader testing, manual rendered-contrast inspection, actual 200% browser zoom and text-only resizing, real-device target spacing, broader browser/device review, and production-host verification. The 720px automated viewport remains only a reflow proxy. No WCAG 2.2 AA conformance or release approval is claimed.


## Superseding current-head verification — 26 December 2026

This checkpoint supersedes the earlier workflow-status references above. The reviewed implementation baseline is commit `c845390e553b901e20da3c017b527b56dcd6113d`.

Both complete GitHub Actions workflows passed on this exact commit:
- Push run [51887084667](https://github.com/fortisoma/causala/actions/runs/51887084667).
- Pull-request run [51887086458](https://github.com/fortisoma/causala/actions/runs/51887086458).

The pull-request workflow passed static website quality and Chromium browser quality. Its Chromium job completed strict committed-lockfile installation, `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload. The retained PR artifact is [17888132936](https://github.com/fortisoma/causala/actions/runs/51887086458).

The artifact was downloaded and inspected. Lighthouse 13.9.1 on the local static-server preview reported Performance 100, Accessibility 100, Best Practices 100 and SEO 100. FCP/LCP were 128.9 ms, CLS 0.0314, TBT 0 ms and Speed Index 139 ms. The report retains an estimated 30 KiB document-latency opportunity. These are local lab measurements, not field Core Web Vitals or production-host evidence.

The current contrast export contains 33 selected text samples (4.79:1–18.08:1) and three selected non-text control-boundary samples (4.32:1–4.51:1, against a 3:1 threshold). The axe artifact reports no confirmed automated violations at 1440px and 390px, while retaining 22 desktop and 17 mobile incomplete contrast candidates. These are not confirmed failures, but they remain manual-review work and must not be counted as passed checks.

The artifact and current review evidence do not close the outstanding human gates: desktop/mobile screen-reader testing, exhaustive rendered contrast review, actual 200% browser zoom and text-only resizing, real-device target-spacing review, broader browser/device testing, and production hosting/security verification. No WCAG 2.2 AA conformance or release approval is claimed. PR #1 remains draft, open and unmerged.


## Documentation-head workflow verification — 26 December 2026

The review documents were updated after the implementation evidence checkpoint. These documentation-only commits were themselves checked by GitHub Actions:
- Accessibility review documentation push: [51887422363](https://github.com/fortisoma/causala/actions/runs/51887422363) — passed.
- Security review documentation push: [51887425513](https://github.com/fortisoma/causala/actions/runs/51887425513) — passed.
- Pull-request workflow for the updated review branch: [51887428147](https://github.com/fortisoma/causala/actions/runs/51887428147) — passed.

Each workflow completed the static website quality and Chromium browser quality jobs. The Chromium job includes strict lockfile installation, high-severity dependency audit, browser checks, Lighthouse and audit-artifact upload. These runs verify the repository at the documentation checkpoint; they do not constitute new manual accessibility or production-host testing.

The implementation evidence described above remains tied to its explicitly identified implementation baseline and artifact. Human screen-reader, exhaustive contrast, actual 200% zoom/text resizing, real-device and broader browser checks remain open. Production TLS/headers/hosting/security, privacy/legal and accountable operational foundations remain open. No WCAG 2.2 AA conformance, production readiness, merge, deployment or release approval is claimed. PR #1 remains open, draft and unmerged.

## Latest branch-head verification — 26 December 2026

Reviewed implementation and documentation head before this record: `f35e910bc596098f624eb50385b78c8cf1193343`.

Pull-request workflow [#265](https://github.com/fortisoma/causala/actions/runs/51888103460) completed successfully on that head. Both the static website quality and Chromium browser quality jobs passed. The browser job completed strict committed-lockfile installation, the high-severity dependency audit, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload.

The latest automated suite retains its explicit limitation: the 720 CSS-pixel viewport is a narrow-viewport reflow proxy only. It does not emulate actual 200% browser zoom or text-only resizing. Those checks remain manual gates, alongside desktop/mobile screen-reader testing, exhaustive rendered-contrast review, real-device target-spacing checks and broader browser/device testing.

The previously recorded contrast samples and axe incomplete candidates remain bounded evidence from their identified artifact checkpoint; workflow #265 does not itself perform a new human contrast or assistive-technology review. Lighthouse remains a local static-server lab result, not field Core Web Vitals or production-host evidence.

No WCAG 2.2 AA conformance or release approval is claimed. PR #1 remains open, draft and unmerged.
