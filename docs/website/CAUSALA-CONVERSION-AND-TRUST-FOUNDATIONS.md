# CAUSALA — Conversion and Trust Foundations

**Date:** 26 December 2026  
**Status:** Engineering design checkpoint; proposed implementation sequence, not a launch approval.

## Objective

Develop two credible audience journeys for CAUSALA Personal and CAUSALA Organisations while preserving the current evidence and availability boundaries. Conversion must mean a genuine, intentionally completed next step—not a click, page view, attributed lead or invented expression of interest.

The present website is a static educational/brand experience. It has two proposed audience journeys, five conceptual behavioural-loop explorations and a general CTA that returns visitors to the loops. It does not currently provide a live product, assessment, paid service, booking system, contact endpoint, enquiry form or waitlist. The site must not imply otherwise.

## Current verified state

- Personal journey: Notice → Map → Explore → Experiment → Reflect. Explicitly marked proposed/not available.
- Organisations journey: Define → Understand → Design → Evaluate → Learn. Explicitly marked scope-unvalidated.
- Both pathways describe design hypotheses, not delivery commitments or validated commercial offers.
- Existing responsible-use boundaries distinguish conceptual models from diagnoses, fixed personality types and proven causal instruments.
- No form or personal/behavioural data submission is present.
- The footer and CTA do not advertise a live enquiry channel.
- No analytics or conversion measurement implementation is authorised by this document.

## Conversion architecture

### 1. Personal pathway

**Audience question:** Can CAUSALA help me reflect on a recurring experience in a careful, useful and non-judgemental way?

Proposed journey:
1. Discover the CAUSALA approach and its limitations.
2. Explore one or more optional conceptual reflection prompts.
3. Understand the proposed Personal experience and its current availability.
4. If and when an actual product exists, review its scope, suitability, price (if paid), privacy terms and support boundaries.
5. Take an explicit next step only after those details are true and available.

Do not introduce self-assessment, scoring, diagnosis, personalised recommendations, mental-health claims or collection of personal reflections until product scope, evidence, safeguards, privacy, support and legal review are complete.

### 2. Organisations pathway

**Audience question:** Can CAUSALA help us investigate a defined behavioural or system question using transparent, proportionate evidence?

Proposed journey:
1. Understand the organisational method and its evidence discipline.
2. Review the boundaries around causal claims, data use, consent and governance.
3. Understand the actual research/consulting/product capability once defined.
4. Review scope, deliverables, methodology, data roles, security, commercial terms and accountability.
5. Make a genuine enquiry through a staffed, monitored and secure route once one exists.

Do not claim validated organisational outcomes, proven interventions, live consulting capacity, customer results or enterprise-grade data handling without evidence and operational ownership.

### 3. Conversion hierarchy

Use a clear progression without artificial urgency:
- **Primary:** one audience-specific next step that corresponds to a real available capability.
- **Secondary:** explore the relevant method, evidence and safeguards.
- **Tertiary:** continue learning through the five conceptual loops.

Until a real capability and destination exist, the correct primary action is transparent exploration—not an empty form, dead-end CTA, simulated waitlist or misleading “Book a call” button.

### 4. Conversion measurement requirements

Measurement is a later, separately approved implementation. Define success as a verified business event:
- completed, valid enquiry received by an owned endpoint;
- qualified enquiry reviewed by an accountable human;
- agreed next step accepted;
- contract or payment recorded in the system of record, if applicable.

Do not equate impressions, sessions, CTA clicks, form starts, unqualified submissions or attributed pipeline with collected cash or a completed conversion.

If analytics are introduced:
- prefer first-party, proportionate measurement;
- do not place personal reflections, behavioural narratives, health data or other sensitive information in analytics events, URLs, logs or tracking parameters;
- define purpose, lawful basis, consent requirements, retention and access before deployment;
- minimise identifiers and event payloads;
- document attribution limitations and prevent double-counting;
- provide an accessible route for privacy choices where required;
- do not load non-essential tracking before the required consent.

## Trust architecture

### 1. Evidence and claims register

Maintain a reviewed register for each material public claim:
- exact claim and where it appears;
- classification: established fact, observation, hypothesis, proposed capability or unvalidated claim;
- supporting source and date;
- limitations and alternative explanations;
- reviewer and approval status;
- review/expiry date.

The five loops remain conceptual reflection prompts. Do not represent them as validated psychological constructs, diagnostic categories, predictive models or established causal mechanisms without appropriate research and independent review.

### 2. Method transparency

Publish only methods that are actually defined and used. Explain:
- what is observed and what is inferred;
- how hypotheses are distinguished from causal conclusions;
- what evidence would falsify or revise an interpretation;
- how context, constraints and alternative explanations are considered;
- what the method cannot establish.

Do not invent research partners, scientific endorsements, case studies, sample sizes, validation results or customer outcomes.

### 3. Privacy and data governance

Before any personal or organisational data collection, define:
- controller/processor roles and the actual operating entity;
- data categories, purposes and lawful basis;
- special-category data risks and whether any such processing is necessary at all;
- minimisation, retention, deletion and access controls;
- hosting locations, subprocessors and international transfers;
- security incident handling and user rights processes;
- age/safeguarding boundaries for any Personal experience;
- organisational consent, employee transparency and governance.

Publish a privacy notice only when it accurately describes the real processing operation. Do not use generic boilerplate as a substitute for a data map or legal review.

### 4. Legal and commercial disclosures

Before commercial launch, verify the actual legal entity, trading name, contact details, terms, pricing, cancellation/refund terms where relevant, complaints route and any applicable regulatory obligations. Do not invent an address, registration number, service promise or legal representation.

### 5. Operational trust

A live contact route requires:
- a real destination and named accountable owner;
- monitored operating hours and response expectations;
- spam/abuse controls and rate limiting;
- secure transport and restricted access;
- data minimisation and a retention/deletion process;
- accessible error, confirmation and fallback states;
- tested delivery, alerting and incident handling.

A contact address, endpoint or form must not be added until these details are supplied and verified.

### 6. Security controls

The existing static-source security review remains the baseline. Before launch, verify the real host and CDN:
- HTTPS/TLS and HSTS;
- Content Security Policy and response headers;
- DNS/domain and deployment access controls;
- cache policy and asset delivery;
- dependency vulnerability review and alerting;
- backup/rollback and incident ownership;
- any analytics, contact, API or data-processing threat-model changes.

Repository inspection is not production security verification or penetration testing.

## Implementation sequence and gates

| Priority | Work | Exit evidence |
|---|---|---|
| 1 | Freeze current factual claims and availability labels | Reviewed claims register; no implied live offer |
| 2 | Confirm actual Personal and Organisations capability scope | Named owner, deliverables, exclusions, capacity and evidence |
| 3 | Define audience-specific next-step destinations | Each CTA resolves to a real, accessible destination |
| 4 | Define contact and operational ownership | Verified endpoint, accountable owner, monitored delivery and retention |
| 5 | Complete privacy/data map and legal review | Accurate notices and approved processing design |
| 6 | Implement and test conversion route | End-to-end delivery, abuse controls, accessibility and error handling |
| 7 | Approve measurement design | Event dictionary, privacy review, consent and data minimisation |
| 8 | Verify production trust controls | Host/CDN/TLS/header/security evidence and rollback plan |
| 9 | Review conversion quality | Genuine enquiries, qualification and downstream outcomes—not vanity metrics |

## Decisions and evidence still required

The following cannot responsibly be fabricated by engineering:
- which Personal product or service will actually be delivered, by whom and when;
- which Organisations capability is commercially approved and deliverable;
- the legal entity and verified public contact details;
- the person/team responsible for enquiries and response service levels;
- the actual data processing, retention, hosting and subprocessors;
- commercial terms and support boundaries;
- whether analytics are needed and, if so, which approved provider and configuration.

Until these are resolved, preserve the current truthful educational experience and do not add data collection or a simulated conversion mechanism.

## Governance

This document is an engineering design checkpoint. It does not approve a product launch, legal/privacy claims, analytics, contact data collection, production deployment or release. Any implementation that introduces personal/behavioural data processing or commercial commitments requires the relevant factual inputs, review and explicit approval first.
