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
assert.ok(html.includes(".js .reveal{opacity:1;transform:none;transition:none}"), "Reduced-motion rules must override the JavaScript reveal state.");
assert.ok(html.includes('<div class="loop-tabs" role="group" aria-label="Choose a behavioural loop">'), "The loop toggle controls must expose their accessible group name.");
assert.ok(html.includes('<span aria-hidden="true">↗</span>'), "Decorative intro arrows must be hidden from assistive technology.");
assert.ok(html.includes('<span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>'), "The mobile menu glyph must be hidden from assistive technology.");
assert.equal((html.match(/class="brand-symbol" aria-hidden="true"/g) || []).length, 2, "Decorative brand symbols must be hidden from assistive technology.");
assert.ok(!html.includes('aria-label="CAUSALA home"'), "The brand link name must come from its visible content.");
assert.ok(html.includes('src="assets/causala-causal-field.svg"'), "The hero must use the bespoke CAUSALA artwork asset.");
assert.ok(html.includes('alt="" width="560" height="560" fetchpriority="high"'), "Decorative hero artwork must reserve layout space and load at high priority.");
assert.ok(artwork.includes('<svg xmlns="http://www.w3.org/2000/svg"') && artwork.includes('viewBox="0 0 560 560"'), "The bespoke hero artwork must be a scalable vector.");
assert.ok(artwork.includes('id="title"') && artwork.includes('id="desc"'), "The SVG must include an internal title and description.");

assert.equal((html.match(/class="path-status"/g) || []).length, 4, "Both audience cards and detailed journeys must disclose their current maturity.");
assert.equal((html.match(/class="path-status"/g) || []).length - (html.match(/class="path-detail-card"/g) || []).length, 2, "The original audience cards must retain their maturity disclosures.");
assert.ok(html.includes('id="personal-pathway"') && html.includes('id="organisations-pathway"'), "Personal and organisational journeys must have distinct destinations.");
assert.ok(html.includes('href="#personal-pathway"') && html.includes('href="#organisations-pathway"'), "Each audience card must link to its own journey.");
assert.ok(html.includes("A reflective journey for an individual.") && html.includes("An evidence-led inquiry for a system."), "The two audience journeys must explain their distinct purpose.");
assert.ok(html.includes("Proposed experience · Not available") && html.includes("Proposed capability pathway · Scope unvalidated"), "Detailed journeys must retain truthful maturity disclosures.");
assert.ok(html.includes("lawful and ethical data use") && html.includes("no implication of clinical diagnosis or treatment"), "Journey content must preserve privacy, ethical and clinical boundaries.");
assert.ok(html.includes('id="loop-trigger"') && html.includes('id="loop-function"') && html.includes('id="loop-cost"') && html.includes('id="loop-experiment"'), "The loop detail experience must expose trigger, function, cost and experiment.");
assert.equal((html.match(/data-loop="[0-4]"/g) || []).length, 10, "Each of the five loops must have a diagram control and a tab control.");
assert.ok(html.includes("Five prompts for reflection · not fixed categories"), "The loop diagram must not imply the five conceptual models are a fixed sequence or classification.");
const expectedLoopLabels = ["Approval", "Control", "Avoidance", "Agency", "Rescuer"];
for (let index = 0; index < expectedLoopLabels.length; index += 1) {
  const label = expectedLoopLabels[index];
  const number = String(index + 1).padStart(2, "0");
  assert.ok(html.includes("<b>" + label + "</b>"), "Diagram control must show approved label " + label + ".");
  assert.ok(html.includes(">" + number + " " + label + "</button>"), "Loop tab must show approved label " + label + ".");
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, "HTML IDs must be unique.");

// Static security guardrails: the current brochure site has no forms, API client or third-party scripts.
assert.equal((html.match(/<form\b/gi) || []).length, 0, "Do not expose a non-functional form without a verified submission endpoint.");
assert.equal((html.match(/<script\b[^>]*src=/gi) || []).length, 0, "Unexpected third-party JavaScript must not be introduced without security review.");
assert.equal((html.match(/\son[a-z]+\s*=/gi) || []).length, 0, "Use reviewed script listeners rather than inline HTML event handlers.");
const externalHosts = [...html.matchAll(/(?:href|src)=["']https?:\/\/([^/"']+)/gi)].map(match => match[1].toLowerCase());
for (const host of externalHosts) {
  assert.ok(["fonts.googleapis.com", "fonts.gstatic.com"].includes(host), "External origin requires explicit security review: " + host);
}
for (const link of html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)) {
  assert.match(link[0], /rel=["'][^"']*\bnoopener\b[^"']*["']/i, "New-tab links must use rel=noopener.");
}

const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
for (const anchor of anchors) assert.ok(ids.includes(anchor), "Internal link target #" + anchor + " must exist.");

assert.equal((script.match(/trigger:/g) || []).length, 5, "All five behavioural loop models must define structured insight.");
new vm.Script(script, { filename: "inline-website.js" });

function makeClassList(initial = []) {
  const values = new Set(initial);
  return {
    add(value) { values.add(value); },
    remove(value) { values.delete(value); },
    toggle(value, force) {
      const shouldAdd = force === undefined ? !values.has(value) : Boolean(force);
      if (shouldAdd) values.add(value); else values.delete(value);
      return shouldAdd;
    },
    contains(value) { return values.has(value); }
  };
}
function makeElement({tagName = "DIV", classes = [], dataset = {}} = {}) {
  return {
    tagName, dataset, classList: makeClassList(classes), attributes: {}, listeners: {},
    textContent: "", tabIndex: 0,
    addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); },
    setAttribute(name, value) { this.attributes[name] = value; },
    focus() { this.focused = true; },
    dispatch(type, event = {}) { for (const callback of this.listeners[type] || []) callback({preventDefault() { this.defaultPrevented = true; }, ...event}); }
  };
}
const loopControls = Array.from({length: 10}, (_, index) =>
  makeElement({tagName: "BUTTON", classes: [index < 5 ? "cycle-node" : "loop-tab"], dataset: {loop: String(index % 5)}})
);
const cycleNodes = loopControls.slice(0, 5);
const elementIds = ["loop-announcement", "loop-kicker", "loop-title", "loop-description", "loop-prompt", "loop-trigger", "loop-function", "loop-cost", "loop-experiment", "year"];
const elementsById = Object.fromEntries(ids.map(id => [id, makeElement()]));
const menuButton = makeElement({tagName: "BUTTON", classes: ["menu"]});
const nav = makeElement({classes: ["navlinks"]});
const navLinks = [makeElement({tagName: "A"}), makeElement({tagName: "A"})];
nav.querySelectorAll = selector => selector === "a" ? navLinks : [];
const documentListeners = {};
const document = {
  documentElement: makeElement(),
  getElementById(id) { assert.ok(elementsById[id], "Unexpected requested element #" + id); return elementsById[id]; },
  querySelectorAll(selector) {
    if (selector === "[data-loop]") return loopControls;
    if (selector === ".cycle-node") return cycleNodes;
    if (selector === ".reveal") return [];
    throw new Error("Unexpected selector: " + selector);
  },
  querySelector(selector) {
    const match = selector.match(/^\.cycle-node\[data-loop="([0-4])"\]$/);
    if (match) return cycleNodes[Number(match[1])];
    if (selector === ".menu") return menuButton;
    if (selector === ".navlinks") return nav;
    throw new Error("Unexpected selector: " + selector);
  },
  addEventListener(type, callback) { (documentListeners[type] ||= []).push(callback); }
};
const browserContext = {document, window: {}, Date, console};
vm.runInNewContext(script, browserContext, {filename: "inline-website-interactions.js"});

assert.equal(elementsById["loop-title"].textContent, "Approval Loop", "The initial loop must render.");
assert.equal(elementsById["loop-announcement"].textContent.startsWith("Approval Loop selected."), true, "The initial loop must be announced.");
for (let index = 0; index < 5; index++) {
  loopControls[5 + index].dispatch("click");
  assert.equal(elementsById["loop-title"].textContent, ["Approval Loop", "Control Loop", "Avoidance Loop", "Constrained Agency Loop", "Rescuer Loop"][index], "Selecting each loop tab must update its detail.");
  assert.equal(elementsById["loop-trigger"].textContent.length > 0, true, "Each loop must expose its possible trigger.");
  assert.equal(elementsById["loop-function"].textContent.length > 0, true, "Each loop must expose its short-term function.");
  assert.equal(elementsById["loop-cost"].textContent.length > 0, true, "Each loop must expose its possible cost.");
  assert.equal(elementsById["loop-experiment"].textContent.length > 0, true, "Each loop must expose its reflective experiment.");
  assert.equal(loopControls.filter(control => control.attributes["aria-pressed"] === "true").length, 2, "Exactly the diagram control and tab for the active loop must be pressed.");
  assert.equal(cycleNodes.filter(node => node.tabIndex === 0).length, 1, "Only the active diagram control must be in the tab order.");
}
for (let index = 0; index < 5; index++) {
  cycleNodes[index].dispatch("click");
  assert.equal(elementsById["loop-title"].textContent, ["Approval Loop", "Control Loop", "Avoidance Loop", "Constrained Agency Loop", "Rescuer Loop"][index], "Selecting each diagram node must update its detail.");
  assert.equal(elementsById["loop-announcement"].textContent.startsWith(["Approval Loop", "Control Loop", "Avoidance Loop", "Constrained Agency Loop", "Rescuer Loop"][index] + " selected."), true, "Diagram selection must update the accessible announcement.");
}
cycleNodes[0].dispatch("keydown", {key: "ArrowRight"});
assert.equal(elementsById["loop-title"].textContent, "Control Loop", "Arrow navigation must advance to the next loop.");
assert.equal(cycleNodes[1].focused, true, "Arrow navigation must move focus with selection.");
cycleNodes[1].dispatch("keydown", {key: "Home"});
assert.equal(elementsById["loop-title"].textContent, "Approval Loop", "Home must select the first loop.");
cycleNodes[0].dispatch("keydown", {key: "End"});
assert.equal(elementsById["loop-title"].textContent, "Rescuer Loop", "End must select the final loop.");
menuButton.dispatch("click");
assert.equal(nav.classList.contains("open"), true, "The mobile menu must open.");
assert.equal(menuButton.attributes["aria-expanded"], "true", "The mobile menu must expose its expanded state.");
documentListeners.keydown[0]({key: "Escape"});
assert.equal(nav.classList.contains("open"), false, "Escape must close the mobile menu.");
assert.equal(menuButton.focused, true, "Closing the mobile menu with Escape must restore focus to its trigger.");
menuButton.dispatch("click");
navLinks[0].dispatch("click");
assert.equal(nav.classList.contains("open"), false, "Following a mobile navigation link must close the menu.");


console.log("CAUSALA website quality checks passed.");
