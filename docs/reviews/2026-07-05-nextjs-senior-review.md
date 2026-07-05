# Next.js Senior Review

Date: 2026-07-05
Scope: `src/app`, `next.config.ts`, project configuration, and delivery readiness for the current marketing site.
Framework baseline: Next.js `16.2.10`, React `19.2.4`, Tailwind CSS `4`.

## What was checked

- App Router structure and client/server boundaries
- Route handler security posture
- CSP and metadata setup
- Performance hot paths
- Codebase organization and maintainability
- Build and lint status

## Validation run

- `npm run lint` ✅
- `npm run build` ✅

Build currently succeeds, so the main gaps are senior-grade architecture, operational hardening, and maintainability rather than compile-time correctness.

## Findings

### High

1. PII is written directly to server logs in the public lead form handler.
   - Reference: `src/app/api/apply/route.ts:39-40`
   - Risk: parent/guardian contact details become part of platform logs, local terminal history, and any downstream log aggregation.
   - Senior-grade expectation: submit to a real provider, log only a request id plus coarse outcome, and redact personal fields by default.

2. The current CSP intentionally allows inline scripts globally.
   - Reference: `next.config.ts:5-15`, `src/app/layout.tsx:70-74`
   - Risk: `'unsafe-inline'` materially weakens XSS protection. The inline JSON-LD block is what makes the current policy convenient but broad.
   - Senior-grade expectation: move toward nonce-based CSP or SRI-backed strict CSP for production, and keep inline execution allowances as narrow as possible.

3. The entire landing page is a single Client Component entrypoint.
   - Reference: `src/app/page.tsx:1-8`
   - Risk: all hero content, section markup, animation data, and imported libraries are forced into the client bundle. This works against Next.js 16's default server-first model.
   - Senior-grade expectation: keep `page.tsx` server-rendered and isolate animation/form logic into small client islands.

### Medium

4. GSAP ticker work is registered but not explicitly removed on cleanup.
   - Reference: `src/app/page.tsx:151-153`, `src/app/page.tsx:261-267`
   - Risk: remounts, reduced-motion changes, or breakpoint mode switches can leave background animation work attached longer than intended.
   - Senior-grade expectation: keep a stable ticker callback reference and remove it during teardown.

5. Scroll progress updates are routed through React state on the hottest animation path.
   - Reference: `src/app/page.tsx:186-193`
   - Risk: `setScrollProgress` and repeated `gsap.to(...)` calls on every `ScrollTrigger` update can create unnecessary render churn.
   - Senior-grade expectation: use direct DOM setters or GSAP quick setters for frame-by-frame visual updates, and reserve React state for coarse UI state.

6. The public `/api/apply` endpoint has validation but no abuse controls yet.
   - Reference: `src/app/api/apply/route.ts:7-42`
   - Risk: easy spam target, no rate limiting, no origin strategy, no request correlation, and no failure handling contract before a CRM/email provider is attached.
   - Senior-grade expectation: define rate limiting, origin checks, structured errors, and delivery semantics before wiring side effects.

7. Metadata is still placeholder-grade for production.
   - Reference: `src/app/layout.tsx:12-42`
   - Risk: `.example` `metadataBase` and missing OG image / sitemap / robots support will produce broken social and SEO behavior at launch.
   - Senior-grade expectation: production domain from config, complete metadata assets, and environment-safe URL management.

### Low

8. The codebase is hard to extend because most behavior lives in a single page file.
   - Reference: `src/app/page.tsx` (`685` lines)
   - Risk: new work will couple animation, content, form behavior, and layout concerns into one file, increasing review and regression cost.
   - Senior-grade expectation: split by feature, keep route files thin, and colocate internal modules behind private folders or feature directories.

9. Project documentation and scaffolding are still template-level.
   - Reference: `README.md:1-36`
   - Risk: future contributors and agents lack a project-specific definition of done, architecture rules, and rollout expectations.
   - Senior-grade expectation: spec-driven workflow, project-specific README, and explicit acceptance criteria for new work.

10. There is at least one unused dependency.
   - Reference: `package.json:16`
   - Note: `next-themes` is declared but not used in `src/`.
   - Senior-grade expectation: keep dependencies intentional to reduce install surface and maintenance noise.

## Recommended execution order

1. Harden the lead capture path.
   - Remove PII logging.
   - Introduce delivery abstraction, rate limiting, and operational telemetry.

2. Restore a server-first architecture.
   - Convert the route page back to a Server Component.
   - Move animation, scroll, and form behavior into focused client modules.

3. Tighten production metadata and security headers.
   - Replace placeholder domain handling.
   - Add `robots`, `sitemap`, and share images.
   - Plan a stricter CSP path compatible with Next.js 16.

4. Refactor for maintainability.
   - Establish feature folders and small components.
   - Add route-level error handling and project docs.

## Suggested target structure

```text
src/
  app/
    (marketing)/
      page.tsx
      layout.tsx
      robots.ts
      sitemap.ts
      opengraph-image.tsx
      twitter-image.tsx
    api/
      apply/
        route.ts
  features/
    marketing/
      home/
        _components/
        _data/
        _hooks/
        client-home.tsx
        home-content.ts
    lead-capture/
      server/
      validation/
  lib/
    env/
    security/
    telemetry/
```

## Open gaps

- No automated tests were found for the route handler or page behavior.
- No global error UI or custom not-found UI is present yet.
- README is not aligned with the current product or deployment model.
