import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const mime = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = normalize(join(root, relative));
    if (!file.startsWith(root)) throw new Error('Invalid path');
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
try {
  browser = await chromium.launch({ headless: true });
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

  const heroImage = page.locator('.causal-field');
  await expectImageLoaded(heroImage);
  await revealAllSections(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(750);
  await page.screenshot({ path: 'artifacts/causala-desktop.png', fullPage: true });

  const tabs = page.locator('.loop-tabs button[data-loop]');
  await tabs.nth(2).click();
  await page.locator('#loop-title').waitFor();
  assert.equal(await page.locator('#loop-title').textContent(), 'Avoidance Loop');
  assert.equal(await tabs.nth(2).getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#loop-announcement').textContent(), /Avoidance Loop selected/);

  const nodes = page.locator('.cycle-node[data-loop]');
  await nodes.nth(3).click();
  assert.equal(await page.locator('#loop-title').textContent(), 'Victim Loop');
  assert.equal(await nodes.nth(3).getAttribute('aria-pressed'), 'true');
  assert.equal(await nodes.nth(3).evaluate(el => el.tabIndex), 0);
  assert.equal(await nodes.nth(0).evaluate(el => el.tabIndex), -1);

  await nodes.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#loop-title').textContent(), 'Control Loop');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '1');
  await page.keyboard.press('End');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '4');
  await page.keyboard.press('Home');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.loop), '0');

  for (const width of [1024, 768, 390, 360]) {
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
  const menu = page.locator('.menu');
  const nav = page.locator('.navlinks');
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  assert.ok(await nav.evaluate(el => el.classList.contains('open')));
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('menu')), true);
  await menu.click();
  await nav.locator('a[href="#approach"]').click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.ok(!(await nav.evaluate(el => el.classList.contains('open'))));
  await page.screenshot({ path: 'artifacts/causala-mobile.png', fullPage: true });

  assert.deepEqual(failures, [], `browser runtime/console errors: ${failures.join(' | ')}`);
  console.log('PASS: Chromium page load, hero asset, loop controls, keyboard navigation, responsive widths and mobile navigation.');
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
