# 001 Foundation Hardening And Organization

- Spec ID: `001`
- Status: active
- Title: Harden lead capture, restore server-first boundaries, and organize the marketing app for sustained work
- Owner: future implementation agent
- Last updated: 2026-07-05

## Summary

The current site is visually strong and already builds cleanly, but it is not yet at senior-grade production readiness. This spec turns the review into an execution plan focused on three outcomes: secure lead capture, better Next.js 16 architecture, and a codebase shape that multiple future agents can extend safely.

## Why this exists

- User or business outcome:
  - protect lead data
  - improve launch readiness
  - reduce regressions when new sections or campaigns are added
- Technical outcome:
  - smaller client boundary
  - clearer module ownership
  - production-ready metadata and operational controls
- Why now:
  - the codebase is still small enough to restructure cheaply

## Current state

- Routes:
  - `/`
  - `/api/apply`
- Relevant files:
  - `src/app/page.tsx`
  - `src/app/layout.tsx`
  - `src/app/api/apply/route.ts`
  - `next.config.ts`
- Known constraints:
  - Next.js `16.2.10`
  - React `19.2.4`
  - landing page depends on `gsap` and `lenis`
  - current visual design should be preserved during refactor
- Existing risks:
  - PII logging
  - global client boundary
  - CSP uses `'unsafe-inline'`
  - no test coverage

## Required framework references

- `node_modules/next/dist/docs/01-app/02-guides/production-checklist.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
- `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`

## Scope

### In scope

- remove raw PII logging from the form route
- define a server-side lead submission boundary
- add abuse-control strategy for `/api/apply`
- split static page content from client-only animation logic
- reorganize the home page into feature modules
- replace placeholder metadata setup
- add missing production metadata assets and route conventions
- add route-level error handling and contributor docs where justified

### Out of scope

- redesigning the brand or visual direction
- adding a full CMS
- multilingual content
- CRM vendor lock-in decisions beyond a thin integration boundary

## Requirements

### Functional requirements

- visitors can still submit the trial request form
- animated experience remains available on capable devices
- reduced-motion and smaller-screen behavior remain supported

### Non-functional requirements

- Security:
  - no raw contact details in logs
  - validation remains server-side
  - basic anti-abuse measures are present before real side effects ship
- Performance:
  - the route page is server-rendered by default
  - GSAP/Lenis only load inside the smallest necessary client surface
  - animation plumbing avoids frame-by-frame React rerenders where possible
- Accessibility:
  - focus handling, reduced motion, and status messaging continue to work
- Observability:
  - route handler emits request ids and coarse success/failure signals only
- SEO / metadata:
  - production-safe canonical URL configuration
  - `robots`, `sitemap`, and social image coverage

## Proposed design

### Target architecture

```text
src/
  app/
    (marketing)/
      page.tsx
      layout.tsx
      not-found.tsx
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
          hero.tsx
          metrics.tsx
          radar.tsx
          trial-form.tsx
          section-nav.tsx
        _hooks/
          use-cinematic-scroll.ts
          use-responsive-motion.ts
        _data/
          home-content.ts
        client-home.tsx
        server-home-page.tsx
    lead-capture/
      server/
        submit-lead.ts
        rate-limit.ts
      validation/
        apply-schema.ts
  lib/
    env/
      public-site-url.ts
    security/
      csp.ts
    telemetry/
      logger.ts
```

### Data flow

1. `app/(marketing)/page.tsx` stays server-first and renders static content plus a small client entrypoint.
2. `client-home.tsx` owns only animation state, viewport detection, and interactive navigation.
3. The form posts to `/api/apply`.
4. `/api/apply` validates input, checks abuse controls, forwards to a delivery service abstraction, and returns sanitized user-facing results.

### Failure handling

- validation failures return explicit `400` payloads
- abuse controls return a generic retry-later message
- provider failures return a stable fallback response and log a request id only
- UI shows inline status without leaking internal errors

## Implementation slices

1. Lead capture hardening
   - Goal: remove PII logging and create a real server-side submission boundary
   - Files: `src/app/api/apply/route.ts`, `src/features/lead-capture/**`, `src/lib/telemetry/**`
   - Verification: unit tests if added, manual POST validation, `npm run lint`, `npm run build`

2. Server/client boundary refactor
   - Goal: make the page route server-first and isolate client code
   - Files: `src/app/page.tsx` or `src/app/(marketing)/page.tsx`, `src/features/marketing/home/**`
   - Verification: inspect build output, verify page still prerenders where expected, smoke-test motion behavior

3. Performance cleanup
   - Goal: remove ticker leaks and reduce per-frame React updates
   - Files: `src/features/marketing/home/_hooks/**`, client modules
   - Verification: cleanup reviewed manually, no repeated ticker registration on remount, smooth scroll behavior retained

4. Metadata and delivery readiness
   - Goal: replace placeholders and add framework-native SEO assets
   - Files: `src/app/layout.tsx`, metadata files, `src/lib/env/**`
   - Verification: build output includes metadata routes, canonical URL values come from config

5. Safety net and docs
   - Goal: improve resilience and handoff quality
   - Files: `README.md`, `not-found.tsx`, `global-error.tsx` if introduced, `docs/specs/**`
   - Verification: manual not-found/error checks, docs reviewed for accuracy

## Acceptance criteria

- no personal contact data is written to logs by default
- `/api/apply` has a documented abuse-control path
- landing page route no longer starts with a broad `'use client'` boundary
- route-level code is split into focused feature modules
- canonical URL and metadata no longer rely on `.example`
- project contains a reusable spec template and an active execution spec

## Verification plan

- `npm run lint`
- `npm run build`
- Manual checks:
  - submit valid and invalid form payloads
  - verify reduced-motion behavior
  - verify section navigation on desktop and mobile
  - verify metadata routes exist

## Risks and mitigations

- Risk: refactor breaks the carefully tuned visual experience
  Mitigation: preserve content/data constants, refactor in slices, and visually verify after each slice

- Risk: strict CSP changes accidentally force dynamic rendering or break inline metadata
  Mitigation: document chosen CSP strategy explicitly before implementation and follow the Next.js 16 CSP guide

- Risk: adding anti-abuse controls introduces false positives
  Mitigation: start with conservative limits and generic fallback responses

## Rollback plan

Keep visual refactor and route-handler hardening in separate commits or PRs. If needed, revert the structural refactor while retaining safe server-side validation and logging changes.

## Follow-up

- add automated coverage for the form contract
- add bundle analysis if client payload remains heavy after refactor
- consider experimental SRI if the team wants a stricter static-friendly CSP path
