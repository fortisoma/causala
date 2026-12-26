import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const artwork = readFileSync(new URL("../assets/causala-causal-field.svg", import.meta.url), "utf8");

const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((match) => match[1]).join("\n");

assert.ok(html.includes("<main id=\"main-content\">"), "A main landmark and skip-link target must exist.");
assert.ok(html.includes('href="#main-content"'), "A skip-to-content link must exist.");
assert.ok(html.includes('aria-controls="primary-navigation"'), "The mobile menu must identify its controlled navigation.");
assert.ok(html.includes('id="primary-navigation"'), "The controlled navigation landmark must exist.");
assert.ok(html.includes('aria-live="polite"'), "Loop updates must be announced politely.");
assert.ok(html.includes('id="loop-announcement" role="status" aria-live="polite" aria-atomic="true"'), "Loop selection must use a concise atomic status announcement.");
assert.ok(html.includes("loop-announcement').textContent=d.title+' selected. '+d.description"), "The live status must announce the selected loop and its description.");
assert.equal((html.match(/<script(?:\s[^>]*)?>/gi) || []).length, 1, "The page must have one inline interaction entry point.");
assert.ok(html.includes('<section class="evidence" id="evidence">'), "The evidence-discipline section must exist.");
assert.equal((html.match(/class="evidence-step"/g) || []).length, 4, "All four evidence-status stages must be present.");
for (const status of ["Descriptive", "A perspective", "To be examined", "Requires evidence"]) {
  assert.ok(html.includes(status), "Evidence status " + status + " must be visible.");
}
assert.ok(html.includes("@media(prefers-reduced-motion:reduce)"), "Motion must respect reduced-motion preferences.");
assert.ok(html.includes('src="assets/causala-causal-field.svg"'), "The hero must use the bespoke CAUSALA artwork asset.");
assert.ok(html.includes('alt="" width="560" height="560" fetchpriority="high"'), "Decorative hero artwork must reserve layout space and load at high priority.");
assert.ok(artwork.includes('<svg xmlns="http://www.w3.org/2000/svg"') && artwork.includes('viewBox="0 0 560 560"'), "The bespoke hero artwork must be a scalable vector.");
assert.ok(artwork.includes('id="title"') && artwork.includes('id="desc"'), "The SVG must include an internal title and description.");

assert.equal((html.match(/class="path-status"/g) || []).length, 2, "Both audience pathways must disclose their current maturity.");
assert.ok(html.includes('id="loop-trigger"') && html.includes('id="loop-function"') && html.includes('id="loop-cost"') && html.includes('id="loop-experiment"'), "The loop detail experience must expose trigger, function, cost and experiment.");
assert.equal((html.match(/data-loop="[0-4]"/g) || []).length, 10, "Each of the five loops must have a diagram control and a tab control.");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, "HTML IDs must be unique.");

const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
for (const anchor of anchors) assert.ok(ids.includes(anchor), "Internal link target #" + anchor + " must exist.");

assert.equal((script.match(/trigger:/g) || []).length, 5, "All five behavioural loop models must define structured insight.");
new vm.Script(script, { filename: "inline-website.js" });

console.log("CAUSALA website quality checks passed.");
