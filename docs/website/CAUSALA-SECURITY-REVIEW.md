# CAUSALA Website Security Review

**Review date:** 26 December 2026  
**Reviewed branch:** `feat/premium-website-engineering-standard`  
**Status:** Static-source checkpoint only. Production security review and hosting-header verification remain open.

## Observed application surface

The current website is a static, single-page experience. The reviewed source contains:
- One inline interaction script for the behavioural-loop selector, mobile navigation and reveal effects.
- No HTML forms or client-side submission endpoint.
- No third-party JavaScript imports.
- No inline HTML event-handler attributes.
- Google Fonts as the only external origin (`fonts.googleapis.com` and `fonts.gstatic.com`).
- Local SVG artwork and favicon assets.
- No account, payment, authentication, user-generated-content or personal-data processing flow in the current page.

Static CI now enforces these observed constraints: unexpected external origins, third-party script imports, inline event handlers, non-functional forms and unsafe new-tab links fail the website-quality check.

## Security controls required before production

These controls depend on the selected hosting platform/CDN and cannot be verified from the repository alone.

1. **Content Security Policy:** configure a response-header CSP. The current inline script/style and Google Fonts require a considered policy. Prefer moving inline code/styles to versioned same-origin assets and self-hosting fonts where feasible; otherwise use CSP hashes/nonces for inline code rather than broad `unsafe-inline`. Restrict `default-src`, `script-src`, `style-src`, `font-src`, `img-src`, `connect-src`, `base-uri`, `form-action` and `frame-ancestors` to actual requirements.
2. **Transport and browser headers:** enable HTTPS and HSTS after HTTPS is confirmed across all intended hostnames; set `X-Content-Type-Options: nosniff`, a restrictive `Referrer-Policy`, and a least-privilege `Permissions-Policy`.
3. **Framing and embedding:** use CSP `frame-ancestors` to prevent unapproved embedding. Do not rely on a meta tag for controls that require HTTP response headers.
4. **Dependencies:** Direct Node test dependencies are pinned in `package.json` and a committed lockfile v3 (78 package entries) is present on the reviewed branch. Its root dependencies match `package.json`: axe-core 4.14.1, chrome-launcher 1.2.0, Lighthouse 13.9.1 and Playwright 1.56.1. The current workflow uses strict `npm ci --ignore-scripts --no-audit --no-fund` against that committed lockfile, then runs `npm audit --audit-level=high`. Both push run [51886288181](https://github.com/fortisoma/causala/actions/runs/51886288181) and pull-request run [51886292534](https://github.com/fortisoma/causala/actions/runs/51886292534) passed both steps on branch head `1e0fde98c5f854dddc3c483697c0630004c1551f`. The workflow has read-only repository permissions and does not regenerate or commit lockfiles. This test-toolchain audit does not replace dependency alerting, periodic transitive-dependency review or production dependency governance.
5. **Third-party fonts:** assess privacy, availability and supply-chain implications of Google Fonts. Consider self-hosting the required font files and limiting preconnects.
6. **Operational controls:** configure domain/DNS protection, TLS renewal, CDN/cache policy, origin access restrictions, deployment permissions, rollback and security contact ownership.
7. **Future contact or data collection:** do not add a form until a real endpoint, data minimisation, retention, abuse/rate limiting, spam controls, secure transport, privacy notice and operational ownership have been reviewed.

## Verification still required

- Inspect actual production response headers and TLS configuration.
- Run an external passive security/header scan against the deployed preview once a host exists.
- Review the current dependency audit output, enable/confirm automated dependency-security alerts and periodically reassess the committed lockfile.
- Verify hosting, DNS, deployment permissions and rollback controls.
- Re-review the threat model when analytics, contact forms, accounts, APIs or other data collection are introduced.

## Conclusion

No critical issue was identified in this narrow static-source inspection, but this is **not** a penetration test, vulnerability assessment, privacy assessment or production security sign-off. No deployment is authorised by this document. The security gates above remain open until verified against the actual hosting environment.


## Superseding current-head dependency and CI checkpoint — 26 December 2026

This section supersedes earlier workflow-status and dependency-audit references above.

Reviewed branch head: `71a37d72e262380a97e47aad3f4e0d363b271327`.

Both complete workflows passed on this exact head:
- Push run [51886781181](https://github.com/fortisoma/causala/actions/runs/51886781181).
- Pull-request run [51886785605](https://github.com/fortisoma/causala/actions/runs/51886785605).

The pull-request Chromium job passed strict `npm ci --ignore-scripts --no-audit --no-fund` against the committed lockfile, followed by `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload. All job cleanup steps completed successfully. The workflow uses read-only repository permissions and does not regenerate or commit lockfiles.

The dependency check covers the browser-test toolchain in this repository. It does not replace periodic transitive-dependency review, dependency-alert configuration verification or production dependency governance.

No production host was supplied or verified in this review. TLS/HSTS, CSP, response headers, DNS/domain controls, CDN/cache configuration, deployment permissions, rollback, privacy/data processing and external security scanning remain open. This remains a static-source and CI checkpoint, not a penetration test, privacy assessment or production security sign-off. PR #1 remains draft and unmerged; no deployment or release is authorised.


## Superseding current-head dependency and CI checkpoint — 26 December 2026

This checkpoint supersedes the earlier workflow-status and dependency-audit references above. The reviewed implementation baseline is commit `c845390e553b901e20da3c017b527b56dcd6113d`.

Both complete workflows passed on this exact commit:
- Push run [51887084667](https://github.com/fortisoma/causala/actions/runs/51887084667).
- Pull-request run [51887086458](https://github.com/fortisoma/causala/actions/runs/51887086458).

The pull-request workflow passed strict `npm ci --ignore-scripts --no-audit --no-fund` against the committed lockfile, followed by `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload. The audit and browser checks therefore passed for the repository's current browser-test toolchain at this checkpoint. This does not establish that dependency alerts are enabled, nor does it replace periodic transitive-dependency review or production dependency governance.

No production host was supplied or verified. TLS/HSTS, CSP, response headers, DNS/domain controls, CDN/cache configuration, deployment permissions, rollback, external security scanning, privacy/data processing and operational ownership remain open. This is a static-source and CI checkpoint, not a penetration test, vulnerability assessment, privacy assessment or production security sign-off. PR #1 remains draft and unmerged; no deployment or release is authorised.


## Documentation-head workflow verification — 26 December 2026

The security review documentation was updated after the implementation evidence checkpoint. These documentation-only commits were themselves checked by GitHub Actions:
- Accessibility review documentation push: [51887422363](https://github.com/fortisoma/causala/actions/runs/51887422363) — passed.
- Security review documentation push: [51887425513](https://github.com/fortisoma/causala/actions/runs/51887425513) — passed.
- Pull-request workflow for the updated review branch: [51887428147](https://github.com/fortisoma/causala/actions/runs/51887428147) — passed.

Each workflow completed the static website quality and Chromium browser quality jobs. The Chromium job includes strict lockfile installation, high-severity dependency audit, browser checks, Lighthouse and audit-artifact upload. These runs verify the repository at the documentation checkpoint; they do not constitute new manual accessibility or production-host testing.

The implementation evidence described above remains tied to its explicitly identified implementation baseline and artifact. Production TLS/HSTS, CSP, response headers, DNS/domain controls, CDN/cache, deployment permissions, rollback, external security scanning, privacy/data processing and accountable operational ownership remain unverified. This is not a penetration test, privacy assessment or production security sign-off. No merge, deployment or release approval is claimed. PR #1 remains open, draft and unmerged.

## Latest branch-head verification — 26 December 2026

Reviewed branch head before this record: `f35e910bc596098f624eb50385b78c8cf1193343`.

Pull-request workflow [#265](https://github.com/fortisoma/causala/actions/runs/51888103460) completed successfully on that head. Both static website quality and Chromium browser quality jobs passed. The Chromium job completed strict committed-lockfile installation, `npm audit --audit-level=high`, Chromium installation, real-browser checks, Lighthouse and audit-artifact upload.

This confirms the repository's current automated source and browser-test checkpoint only. It does not verify production TLS/HSTS, CSP or response headers, DNS/domain controls, CDN/cache, deployment permissions, rollback, external security scanning, dependency-alert configuration, privacy/data processing or operational ownership. It is not a penetration test, vulnerability assessment, privacy assessment or production security sign-off.

PR #1 remains open, draft and unmerged. No deployment or release approval is claimed.
