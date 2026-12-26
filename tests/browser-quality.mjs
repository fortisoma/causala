import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const root = process.cwd();
const mime = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = resolve(root, relativePath);
    const pathFromRoot = relative(root, file);
    if (pathFromRoot === '..' || pathFromRoot.startsWith(`..${sep}`) || isAbsolute(pathFromRoot)) {
      throw new Error('Invalid path');
    }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));
let browser;
const failures = [];
const axeManualReview = [];
const contrastSamples = [];
const nonTextContrastSamples = [];
try {
  browser = await chromium.launch({ headless: true });
  const forcedColorsPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await forcedColorsPage.emulateMedia({ forcedColors: 'active' });
  await forcedColorsPage.route('https://fonts.googleapis.com/**', route => route.abort());
  await forcedColorsPage.route('https://fonts.gstatic.com/**', route => route.abort());
  await forcedColorsPage.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  assert.equal(await forcedColorsPage.evaluate(() => matchMedia('(forced-colors: active)').matches), true, 'forced-colours emulation must be active');
  const forcedControlStyles = await forcedColorsPage.evaluate(() => {
    const activeNode = getComputedStyle(document.querySelector('.cycle-node.active'));
    const inactiveNode = getComputedStyle(document.querySelector('.cycle-node:not(.active)'));
    const activeTab = getComputedStyle(document.querySelector('.loop-tabs button.active'));
    const secondaryAction = getComputedStyle(document.querySelector('.btn-line'));
    return { activeNodeBorderWidth: activeNode.borderTopWidth, activeNodeBorderStyle: activeNode.borderTopStyle, inactiveNodeBorderStyle: inactiveNode.borderTopStyle, activeTabBorderWidth: activeTab.borderTopWidth, secondaryActionBorderStyle: secondaryAction.borderTopStyle };
  });
  assert.equal(forcedControlStyles.activeNodeBorderWidth, '2px', 'active diagram selection must retain a distinct forced-colours boundary');
  assert.equal(forcedControlStyles.activeNodeBorderStyle, 'solid', 'active diagram selection must retain a visible forced-colours boundary');
  assert.equal(forcedControlStyles.inactiveNodeBorderStyle, 'solid', 'inactive diagram controls must retain a visible forced-colours boundary');
  assert.equal(forcedControlStyles.activeTabBorderWidth, '2px', 'active loop tab must retain a distinct forced-colours boundary');
  assert.equal(forcedControlStyles.secondaryActionBorderStyle, 'solid', 'secondary action must retain a visible forced-colours boundary');
  await forcedColorsPage.keyboard.press('Tab');
  const forcedFocus = forcedColorsPage.locator('.skip-link');
  assert.equal(await forcedFocus.evaluate(el => el === document.activeElement), true, 'the first keyboard stop must be the visible skip link');
  const focusStyle = await forcedFocus.evaluate(el => { const style = getComputedStyle(el); return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, outlineColor: style.outlineColor }; });
  assert.equal(focusStyle.outlineStyle, 'solid', 'keyboard focus must remain visible in forced colours');
  assert.equal(focusStyle.outlineWidth, '3px', 'keyboard focus must retain its 3px indicator in forced colours');
  assert.notEqual(focusStyle.outlineColor, 'rgb(250, 128, 109)', 'forced-colours focus must not retain the authored coral outline');
  await forcedColorsPage.close();

  const reducedMotionPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await reducedMotionPage.emulateMedia({ reducedMotion: 'reduce' });
  await reducedMotionPage.route('https://fonts.googleapis.com/**', route => route.abort());
  await reducedMotionPage.route('https://fonts.gstatic.com/**', route => route.abort());
  await reducedMotionPage.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  const reducedMotionStyles = await reducedMotionPage.locator('.reveal').first().evaluate(el => {
    const style = getComputedStyle(el);
    return { opacity: style.opacity, transform: style.transform };
  });
  assert.equal(reducedMotionStyles.opacity, '1', 'reveal content must remain visible when reduced motion is requested');
  assert.equal(reducedMotionStyles.transform, 'none', 'reveal content must not translate when reduced motion is requested');
  await reducedMotionPage.close();

  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', error => failures.push(`page error: ${error.message}`));
  page.on('requestfailed', request => {
    const url = new URL(request.url());
    // Third-party font hosts are deliberately blocked for deterministic CI.
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return;
    failures.push(`request failed: ${request.url()} (${request.failure()?.errorText || 'unknown error'})`);
  });
  // Keep the test deterministic and independent of third-party font availability.
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.route('https://fonts.gstatic.com/**', route => route.abort());

  const response = await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200, 'homepage should load successfully');
  assert.match(await page.title(), /CAUSALA/, 'document title should identify CAUSALA');
  const internalLinks = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => ({
    href: link.getAttribute('href'),
    label: (link.innerText || link.getAttribute('aria-label') || '').trim()
  })));
  const missingAnchors = await page.evaluate(links => links.filter(link =>
    link.href.length > 1 && !document.getElementById(decodeURIComponent(link.href.slice(1)))
  ), internalLinks);
  assert.deepEqual(missingAnchors, [], `internal links must resolve to existing page sections: ${JSON.stringify(missingAnchors)}`);
  const localAssets = await page.locator('img[src], link[rel~="icon"][href]').evaluateAll(elements =>
    elements.map(element => element.getAttribute('src') || element.getAttribute('href'))
      .filter(path => path && !/^(https?:|data:|#)/i.test(path))
  );
  for (const asset of localAssets) {
    const assetResponse = await page.request.get(new URL(asset, page.url()).toString());
    assert.equal(assetResponse.status(), 200, `local asset must load successfully: ${asset}`);
  }
  assert.equal(await page.locator('footer').getByRole('link', { name: 'Next step' }).count(), 1, 'footer navigation must not imply a live enquiries channel before one exists');
  assert.equal(await page.locator('.path-card a[href="#personal-pathway"]').count(), 1, 'the Personal card must link to its own journey');
  assert.equal(await page.locator('.path-card a[href="#organisations-pathway"]').count(), 1, 'the Organisations card must link to its own journey');
  await page.locator('.path-card a[href="#personal-pathway"]').click();
  assert.equal(new URL(page.url()).hash, '#personal-pathway', 'the Personal journey link must navigate to its dedicated destination');
  assert.equal(await page.locator('#personal-pathway').getByRole('heading', { name: 'A reflective journey for an individual.' }).count(), 1, 'the Personal journey must expose its distinct heading');
  await page.locator('.path-card a[href="#organisations-pathway"]').click();
  assert.equal(new URL(page.url()).hash, '#organisations-pathway', 'the Organisations journey link must navigate to its dedicated destination');
  assert.equal(await page.locator('#organisations-pathway').getByRole('heading', { name: 'An evidence-led inquiry for a system.' }).count(), 1, 'the Organisations journey must expose its distinct heading');
  assert.equal(await page.locator('.path-detail-card .path-status').count(), 2, 'both detailed journeys must retain explicit maturity disclosures');
  assert.equal(await page.getByRole('banner').count(), 1, 'the page must expose one banner landmark');
  assert.equal(await page.getByRole('main').count(), 1, 'the page must expose one main landmark');
  assert.equal(await page.getByRole('contentinfo').count(), 1, 'the page must expose one contentinfo landmark');
  assert.equal(await page.getByRole('navigation', { name: 'Main navigation' }).count(), 1, 'the primary navigation must have an accessible name');
  assert.equal(await page.getByRole('group', { name: 'Select one of five behavioural loops' }).count(), 1, 'the loop diagram must be exposed as a named group');
  assert.equal(await page.getByRole('group', { name: 'Choose a behavioural loop' }).count(), 1, 'the loop toggles must be exposed as a named group');
  assert.equal(await page.getByRole('status').count(), 1, 'loop updates must expose a status announcement');
  assert.equal(await page.getByRole('link', { name: /CAUSALA.*HUMAN BEHAVIOUR.*CAUSAL INTELLIGENCE/i }).count(), 2, 'header and footer brand links must expose their visible text');

  for (const [selector, surface, label] of [
    ['.method-head .eyebrow', 'body', 'light-section eyebrow'],
    ['.intro-aside .eyebrow', 'body', 'intro eyebrow'],
    ['.intro-aside .mono', 'body', 'intro label'],
    ['.intro-aside .body', 'body', 'intro supporting text'],
    ['.intro-main .body', 'body', 'intro explanation'],
    ['.boundary-grid .body', '.boundaries', 'boundary introduction'],
    ['.intro-note p', 'body', 'intro note'],
    ['.method-step .num', 'body', 'method step label'],
    ['.method-step p', 'body', 'method body'],
    ['.path-card .mono', '.path-card', 'pathway label'],
    ['.path-card p', '.path-card', 'pathway body'],
    ['.path-card .tagline', '.path-card', 'pathway maturity label'],
    ['.path-status', '.path-card', 'pathway status'],
    ['.path-link', '.path-card', 'audience journey link'],
    ['.path-detail-card>.mono', '.path-detail-card', 'detailed pathway label'],
    ['.path-detail-card h3', '.path-detail-card', 'detailed pathway heading'],
    ['.path-detail-card>p', '.path-detail-card', 'detailed pathway introduction'],
    ['.path-detail-card li', '.path-detail-card', 'detailed pathway step'],
    ['.path-detail-boundary', '.path-detail-card', 'detailed pathway safeguards'],
    ['.boundary span', '.boundaries', 'boundary marker'],
    ['.cta-side p', '.cta', 'call-to-action supporting text'],
    ['.boundary p', '.boundaries', 'boundary body'],
    ['.hero-foot', '.hero', 'hero metadata'],
    ['.cycle-caption', '.loops', 'loop diagram caption'],
    ['.footer-bottom', 'footer', 'footer metadata'],
    ['.hero .btn-lime', '.hero .btn-lime', 'primary lime action'],
    ['.cta .btn', '.cta .btn', 'dark action on lime CTA'],
    ['.cycle-node.active span', '.cycle-node.active', 'active loop index'],
    ['.cycle-node.active b', '.cycle-node.active', 'active loop name'],
    ['.loop-tabs button.active', '.loops', 'active loop tab'],
    ['.loop-detail .mono', '.loops', 'loop detail label'],
    ['.evidence-status', '.evidence', 'evidence status label'],
    ['.footer-col strong', 'footer', 'footer navigation heading']
  ]) {
    await assertContrast(page, selector, surface, 4.5, label);
  }
  await assertBorderContrast(page, '.btn-line', 'rgb(42, 30, 36)', 3, 'secondary hero action boundary over sampled gradient surface');
  await assertBorderContrast(page, '.cycle-node:not(.active)', 'rgb(36, 33, 44)', 3, 'inactive loop diagram control boundary');
  await assertBorderContrast(page, '.loop-tabs button:not(.active)', 'rgb(23, 21, 29)', 3, 'inactive loop tab boundary');
  await writeFile('artifacts/contrast-samples.json', JSON.stringify({
    minimumTextRatio: 4.5,
    samples: contrastSamples,
    minimumNonTextRatio: 3,
    nonTextSamples: nonTextContrastSamples
  }, null, 2));

  // Use an isolated page: the journey checks above changed the URL fragment and focus context.
  // A new page guarantees a clean keyboard sequence without relying on blur(), scroll position or history restoration.
  const keyboardPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await keyboardPage.route('https://fonts.googleapis.com/**', route => route.abort());
  await keyboardPage.route('https://fonts.gstatic.com/**', route => route.abort());
  await keyboardPage.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await keyboardPage.keyboard.press('Tab');
  assert.equal(await keyboardPage.evaluate(() => document.activeElement.classList.contains('skip-link')), true, 'the skip link must be the first keyboard stop and receive keyboard focus');
  const skipOutline = await keyboardPage.locator('.skip-link').evaluate(el => getComputedStyle(el).outlineColor);
  assert.equal(skipOutline, 'rgb(250, 128, 109)', 'keyboard-focused skip link must use a high-contrast indicator over the dark hero');
  assert.ok(contrastRatio(skipOutline, 'rgb(23, 21, 29)') >= 3, 'skip-link focus indicator must reach 3:1 against the dark hero');
  await keyboardPage.close();

  let ctaReached = false;
  for (let index = 0; index < 40; index++) {
    if (await page.locator('.cta .btn').evaluate(el => el === document.activeElement)) {
      ctaReached = true;
      break;
    }
    await page.keyboard.press('Tab');
  }
  assert.equal(ctaReached, true, 'the light-surface CTA must be reachable through keyboard navigation');
  const lightSurfaceOutline = await page.locator('.cta .btn').evaluate(el => getComputedStyle(el).outlineColor);
  assert.equal(lightSurfaceOutline, 'rgb(38, 35, 45)', 'keyboard focus on a light surface must use the dark high-contrast indicator');
  assert.ok(contrastRatio(lightSurfaceOutline, 'rgb(215, 243, 106)') >= 3, 'light-surface focus indicator must reach 3:1 against the CTA background');

  const heroImage = page.locator('.causal-field');
  await expectImageLoaded(heroImage);
  await revealAllSections(page);
  await page.addScriptTag({ content: axe.source });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    if (width === 390) {
      await page.locator('.cycle-panel').scrollIntoViewIfNeeded();
      const center = await page.locator('.cycle-center strong').boundingBox();
      for (const node of await page.locator('.cycle-node').all()) {
        const bounds = await node.boundingBox();
        const overlaps = center.x < bounds.x + bounds.width &&
          center.x + center.width > bounds.x &&
          center.y < bounds.y + bounds.height &&
          center.y + center.height > bounds.y;
        assert.equal(overlaps, false, 'mobile loop controls must not obscure the central CAUSALA label');
      }
    }
    const axeViolations = await page.evaluate(async () => {
      const result = await axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
        }
      });
      return {
        violations: result.violations.map(violation => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          targets: violation.nodes.map(node => node.target)
        })),
        incomplete: result.incomplete.map(item => ({
          id: item.id,
          impact: item.impact,
          help: item.help,
          targets: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary }))
        }))
      };
    });
    assert.deepEqual(axeViolations.violations, [], `axe WCAG 2.2 A/AA violations at ${width}px: ${JSON.stringify(axeViolations.violations)}`);
    axeManualReview.push({ viewport: width, incomplete: axeViolations.incomplete });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await writeFile('artifacts/axe-accessibility-review.json', JSON.stringify({ viewports: [1440, 390], manualReview: axeManualReview }, null, 2));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(750);
  await page.screenshot({ path: 'artifacts/causala-desktop.png', fullPage: true });

  const tabs = page.locator('.loop-tabs button[data-loop]');
  assert.equal(await page.locator('.cycle-caption').textContent(), 'Five prompts for reflection · not fixed categories', 'the diagram must frame loops as prompts rather than fixed categories');
  await tabs.nth(2).click();
  await page.locator('#loop-title').waitFor();
  assert.equal(await page.locator('#loop-title').textContent(), 'Avoidance Loop');
  assert.equal(await tabs.nth(2).getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#loop-announcement').textContent(), /Avoidance Loop selected/);

  const nodes = page.locator('.cycle-node[data-loop]');
  await nodes.nth(3).click();
  assert.equal(await page.locator('#loop-title').textContent(), 'Constrained Agency Loop');
  assert.equal(await nodes.nth(3).getAttribute('aria-pressed'), 'true');
  assert.equal(await nodes.nth(3).evaluate(el => el.tabIndex), 0);
  assert.equal(await nodes.nth(0).evaluate(el => el.tabIndex), -1);

  const expectedLoopTitles = [
    'Approval Loop',
    'Control Loop',
    'Avoidance Loop',
    'Constrained Agency Loop',
    'Rescuer Loop'
  ];
  const expectedLoopLabels = ['Approval', 'Control', 'Avoidance', 'Agency', 'Rescuer'];
  for (let index = 0; index < expectedLoopTitles.length; index += 1) {
    await tabs.nth(index).click();
    assert.equal(await tabs.nth(index).textContent(), `0${index + 1} ${expectedLoopLabels[index]}`, `loop ${index + 1} tab should show its approved visible label`);
    assert.equal(await nodes.nth(index).locator('b').textContent(), expectedLoopLabels[index], `loop ${index + 1} diagram control should show its approved visible label`);
    assert.equal(await page.locator('#loop-title').textContent(), expectedLoopTitles[index], `loop ${index + 1} should render its corresponding title`);
    assert.equal(await tabs.nth(index).getAttribute('aria-pressed'), 'true', `loop ${index + 1} tab should expose its selected state`);
    assert.match(await page.locator('#loop-announcement').textContent(), new RegExp(expectedLoopTitles[index] + ' selected'));
    for (const selector of ['#loop-description', '#loop-prompt', '#loop-trigger', '#loop-function', '#loop-cost', '#loop-experiment']) {
      assert.ok((await page.locator(selector).textContent()).trim().length > 0, `loop ${index + 1} should provide ${selector}`);
    }
    await page.locator('.loop-layout').screenshot({
      path: `artifacts/causala-loop-${String(index + 1).padStart(2, '0')}-${expectedLoopLabels[index].toLowerCase()}.png`
    });
  }

  await nodes.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#loop-title').textContent(), 'Control Loop');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '1');
  await page.keyboard.press('End');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '4');
  await page.keyboard.press('Home');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '0');

  // Narrow viewport reflow proxy only; this does not emulate browser zoom or text-only resizing.
  for (const width of [1440, 1024, 768, 720, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    assert.ok(
      dimensions.document <= dimensions.viewport + 1,
      `horizontal overflow at ${width}px: document ${dimensions.document}px, viewport ${dimensions.viewport}px`
    );
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await tabs.nth(3).click();
  assert.equal(await page.locator('#loop-title').textContent(), 'Constrained Agency Loop');
  await page.locator('.loop-layout').screenshot({ path: 'artifacts/causala-loop-04-agency-mobile.png' });
  for (const selector of ['.cycle-node[data-loop]', '.loop-tabs button[data-loop]']) {
    const controls = page.locator(selector);
    for (let index = 0; index < await controls.count(); index += 1) {
      const bounds = await controls.nth(index).boundingBox();
      assert.ok(bounds.width >= 24 && bounds.height >= 24, `mobile target ${selector}[${index}] must be at least 24 by 24 CSS pixels`);
    }
  }
  const menu = page.locator('.menu');
  const nav = page.locator('.navlinks');
  const menuBounds = await menu.boundingBox();
  assert.ok(menuBounds.width >= 24 && menuBounds.height >= 24, 'mobile navigation trigger must be at least 24 by 24 CSS pixels');
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  assert.equal(await menu.getAttribute('aria-label'), 'Close navigation');
  assert.equal(await menu.locator('.menu-icon').getAttribute('aria-hidden'), 'true');
  assert.ok(await nav.evaluate(el => el.classList.contains('open')));
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await menu.getAttribute('aria-label'), 'Open navigation');
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('menu')), true);
  await menu.click();
  await nav.locator('a[href="#approach"]').click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.ok(!(await nav.evaluate(el => el.classList.contains('open'))));
  await page.screenshot({ path: 'artifacts/causala-mobile.png', fullPage: true });

  assert.deepEqual(failures, [], `browser runtime/console errors: ${failures.join(' | ')}`);
  console.log('PASS: Chromium layout, interactions, accessibility contrast samples, reduced motion, keyboard navigation and mobile navigation.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}


async function revealAllSections(page) {
  const sections = page.locator('.reveal');
  const count = await sections.count();
  for (let index = 0; index < count; index += 1) {
    const section = sections.nth(index);
    await section.scrollIntoViewIfNeeded();
    const element = await section.elementHandle();
    await page.waitForFunction(el => el.classList.contains('visible'), element);
  }
  const visibleCount = await page.locator('.reveal.visible').count();
  assert.equal(visibleCount, count, 'every reveal section should become visible during normal scrolling');
}

async function expectImageLoaded(locator) {
  await locator.waitFor({ state: 'visible' });
  await locator.evaluate(img => img.decode());
  const dimensions = await locator.evaluate(img => ({ width: img.naturalWidth, height: img.naturalHeight }));
  assert.ok(dimensions.width > 0 && dimensions.height > 0, 'hero causal-field SVG should load');
}


async function assertBorderContrast(page, selector, background, minimum, label) {
  const foreground = await page.locator(selector).first().evaluate(el => getComputedStyle(el).borderTopColor);
  const ratio = contrastRatio(foreground, background);
  nonTextContrastSamples.push({ label, selector, foreground, background, ratio: Number(ratio.toFixed(2)), minimum });
  assert.ok(ratio >= minimum, `${label} contrast ${ratio.toFixed(2)}:1 is below ${minimum}:1 (${foreground} over ${background})`);
}

async function assertContrast(page, selector, surfaceSelector, minimum, label) {
  const colors = await page.evaluate(({ selector, surfaceSelector }) => {
    const foregroundElement = document.querySelector(selector);
    const backgroundElement = document.querySelector(surfaceSelector);
    assertElement(foregroundElement, selector);
    assertElement(backgroundElement, surfaceSelector);
    return {
      foreground: getComputedStyle(foregroundElement).color,
      background: getComputedStyle(backgroundElement).backgroundColor
    };
    function assertElement(element, name) {
      if (!element) throw new Error(`Contrast audit target not found: ${name}`);
    }
  }, { selector, surfaceSelector });
  const ratio = contrastRatio(colors.foreground, colors.background);
  contrastSamples.push({ label, selector, surfaceSelector, foreground: colors.foreground, background: colors.background, ratio: Number(ratio.toFixed(2)), minimum });
  assert.ok(ratio >= minimum, `${label} contrast ${ratio.toFixed(2)}:1 is below ${minimum}:1 (${colors.foreground} on ${colors.background})`);
}

function contrastRatio(foreground, background) {
  const parse = value => {
    const match = value.match(/rgba?\(([^)]+)\)/);
    assert.ok(match, `Unsupported computed colour: ${value}`);
    return match[1].split(',').map(part => Number.parseFloat(part.trim()));
  };
  const fg = parse(foreground), bg = parse(background);
  const alpha = fg.length > 3 ? fg[3] : 1;
  const blended = fg.slice(0, 3).map((channel, index) => channel * alpha + bg[index] * (1 - alpha));
  const luminance = channels => {
    const [r, g, b] = channels.map(channel => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const values = [luminance(blended), luminance(bg)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
