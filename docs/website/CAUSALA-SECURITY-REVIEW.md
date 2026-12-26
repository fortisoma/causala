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
4. **Dependencies:** Node dependencies are now pinned in `package.json` and resolved in the committed npm lockfile (lockfile v3, 205 package entries). CI uses `npm ci --ignore-scripts --no-audit --no-fund`, and the pull-request workflow has passed the strict lockfile-based installation step. This establishes reproducible installation for the current Node test toolchain; it does not replace vulnerability auditing, dependency alerting, periodic transitive-dependency review or production dependency governance. Automated npm audit is explicitly disabled in this CI install and remains a separate verification item.
5. **Third-party fonts:** assess privacy, availability and supply-chain implications of Google Fonts. Consider self-hosting the required font files and limiting preconnects.
6. **Operational controls:** configure domain/DNS protection, TLS renewal, CDN/cache policy, origin access restrictions, deployment permissions, rollback and security contact ownership.
7. **Future contact or data collection:** do not add a form until a real endpoint, data minimisation, retention, abuse/rate limiting, spam controls, secure transport, privacy notice and operational ownership have been reviewed.

## Verification still required

- Inspect actual production response headers and TLS configuration.
- Run an external passive security/header scan against the deployed preview once a host exists.
- Review dependency audit output, enable/confirm automated dependency-security alerts and periodically reassess the committed lockfile.
- Verify hosting, DNS, deployment permissions and rollback controls.
- Re-review the threat model when analytics, contact forms, accounts, APIs or other data collection are introduced.

## Conclusion

No critical issue was identified in this narrow static-source inspection, but this is **not** a penetration test, vulnerability assessment, privacy assessment or production security sign-off. No deployment is authorised by this document. The security gates above remain open until verified against the actual hosting environment.
