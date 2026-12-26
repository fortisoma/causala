import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { launch as launchChrome } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const root = process.cwd();
const mime = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const relativePath = (base, target) => relative(base, target);
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = resolve(root, relative);
    const pathFromRoot = relativePath(root, file);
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

await new Promise(resolve => server.listen(4174, '127.0.0.1', resolve));
let chrome;
try {
  chrome = await launchChrome({ chromePath: chromium.executablePath(), chromeFlags: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'] });
  const port = chrome.port;
  assert.ok(Number.isInteger(port) && port > 0, 'Chromium must expose a DevTools debugging port');
  const result = await lighthouse('http://127.0.0.1:4174/', {
    port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    throttlingMethod: 'provided',
    disableStorageReset: true
  });
  assert.ok(result?.lhr, 'Lighthouse must return a report');
  const report = result.lhr;
  const score = category => report.categories[category]?.score ?? null;
  for (const [category, minimum] of [['performance', 0.9], ['accessibility', 0.95], ['best-practices', 0.95], ['seo', 0.95]]) {
    assert.ok(score(category) >= minimum, `Lighthouse ${category} score ${score(category)} is below the CI baseline ${minimum}`);
  }
  const audit = id => {
    const item = report.audits[id];
    return item ? { score: item.score, displayValue: item.displayValue ?? null, numericValue: item.numericValue ?? null, explanation: item.explanation ?? null } : null;
  };
  const summary = {
    requestedUrl: report.requestedUrl,
    finalUrl: report.finalDisplayedUrl,
    fetchTime: report.fetchTime,
    categories: {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo')
    },
    metrics: {
      firstContentfulPaint: audit('first-contentful-paint'),
      largestContentfulPaint: audit('largest-contentful-paint'),
      cumulativeLayoutShift: audit('cumulative-layout-shift'),
      totalBlockingTime: audit('total-blocking-time'),
      speedIndex: audit('speed-index'),
      timeToInteractive: audit('interactive'),
      serverResponseTime: audit('server-response-time')
    },
    notableAudits: {
      renderBlockingResources: audit('render-blocking-resources'),
      imageDelivery: audit('uses-optimized-images'),
      unusedCss: audit('unused-css-rules'),
      unusedJavascript: audit('unused-javascript'),
      fontDisplay: audit('font-display'),
      tapTargets: audit('tap-targets'),
      colorContrast: audit('color-contrast'),
      deprecatedApis: audit('deprecations'),
      efficientCachePolicy: audit('uses-long-cache-ttl'),
      documentLatency: audit('document-latency-insight')
    },
    note: 'Local static-server Lighthouse baseline. Cache lifetime, compression and server-latency findings must be rechecked on the production hosting/CDN. Lab metrics are diagnostic evidence, not field Core Web Vitals or release approval.'
  };
  await writeFile('artifacts/lighthouse-report.json', JSON.stringify(report, null, 2));
  await writeFile('artifacts/lighthouse-summary.json', JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
} finally {
  if (chrome) await chrome.kill();
  await new Promise(resolve => server.close(resolve));
}
