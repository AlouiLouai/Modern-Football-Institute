# Spec-Driven Development

This project should be changed through small, explicit specs instead of ad hoc edits.

The goal is simple:

- keep Next.js 16 work aligned with the framework's current conventions
- reduce regressions in animation-heavy marketing code
- give future agents a clean handoff path

## Required workflow for future agents

1. Read local instructions first.
   - Start with `AGENTS.md`.
   - If the task touches Next.js behavior, read the relevant guide in `node_modules/next/dist/docs/` before editing.

2. Create or update a spec before substantial changes.
   - Any task that changes route structure, metadata, route handlers, security headers, animation behavior, or more than one file should have an active spec.
   - Use [`templates/feature-spec-template.md`](./templates/feature-spec-template.md).

3. Keep the spec implementation-oriented.
   - Record current state, target state, constraints, risks, and acceptance criteria.
   - Break work into vertical slices that can be verified independently.

4. Implement only against the current accepted spec.
   - If scope changes, update the spec first.
   - Do not silently expand work.

5. Verify before handoff.
   - Minimum: `npm run lint` and `npm run build`
   - Add focused manual verification notes for UX, accessibility, and API changes.

6. Close the loop.
   - Update the spec status.
   - Record follow-up debt instead of hiding it in the implementation.

## Folder layout

```text
docs/
  reviews/
  specs/
    active/
    archive/
    templates/
```

## Naming convention

- Active specs: `NNN-short-slug.md`
- Archived specs: keep the same number and move to `archive/`
- Review snapshots: `YYYY-MM-DD-topic.md`

## Project-specific engineering rules

### Next.js 16

- Prefer Server Components by default.
- Use `'use client'` only at the narrowest interactive boundary.
- Keep route files thin and move logic into feature modules.
- Prefer file-based metadata and route conventions over custom `<head>` wiring where possible.

### Security

- No raw PII in logs.
- Public form endpoints must define validation, abuse controls, and delivery failure behavior.
- Header changes must document CSP impact and deployment implications.

### Performance

- Avoid per-frame React state updates for animation plumbing.
- Any large client-only dependency needs an explicit reason in the spec.
- Treat bundle size and hydration scope as first-class constraints for the marketing home page.

### Organization

- Prefer feature folders over monolithic route files.
- Keep content/data constants separate from rendering and effect code.
- Shared server utilities belong in `src/lib` or a feature-local `server/` module.

## Definition of done

A spec is done only when all of the following are true:

- acceptance criteria are met
- lint and build pass
- runtime risks are called out
- follow-up work is captured in writing
- the code shape is easier for the next agent than it was before
