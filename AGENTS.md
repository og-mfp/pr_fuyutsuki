# Project Ovenoz UI — Codex Rules

## To All Agents

After you do the action, please create actions summary in /docs/summary, each day must have 1 md file with the title of date (YYYY-MM-DD), containing agents writing actions, review, result in that md. all action that ordered by creator should be documented in 1 md file of each day. The summary should be detailed and describe in tabular (not all use tabular, but if something technical or complex, use it). The template as follows:

======= [Timestamp] | model-of-the-agent, reasoning-level, token-usage =======
(if multiple agent involved:)
======= [Timestamp] | token-usage =======
List of Agents:

- agent-1 : model-of-the-agent, reasoning-level, job-desc
- agent-2 : model-of-the-agent, reasoning-level, job-desc
- and so on...
  (end_if)

Title: chat-agent-title

Goals: (if goals is not set up, write "-")
what-creator-tells-chat

1. doing_what
2. doing_what

Plans: (if plan is not set up, write "-")
what-creator-tells-you

1. doing_what
2. doing_what

Solution summary:
your_summary

==============================================================================

And, if multiple agents involved, write who does what in the summary.

---

## Scope

These rules apply to the entire `pr_fuyutsuki` repository.

If a directory contains a more specific `AGENTS.md`, follow that file for work inside that directory. The closest applicable `AGENTS.md` takes precedence over broader rules.

Do not inspect or refactor unrelated areas of the repository unless the requested task requires it.

---

## Project Stack

The project stack uses official svelte stack.
Backend: Laravel 13, PHP 8.3+, Laravel Wayfinder
Database: PostgreSQL
Authentication: Laravel Fortify
Authentication Security: Session auth, 2FA, passkeys (WebAuthn)
Frontend: Svelte 5, TypeScript 5, Inertia.js 3, Tailwind CSS 4, Vite 8 + Vite+, Lucide Svelte
Automated testing: PHPUnit, Playwraight (fallback use Puppeteer)

---

## Agent workflow

- Developer implements approved changes.
- Code reviewer checks correctness and regressions.
- Security reviewer audits security-sensistive changes.
- The main agent consolidates findings and resolves disagreements.
- Do not merge or deploy automatically.

---

## General Engineering Rules

Keep changes focused on the requested task.

Prefer the smallest implementation that satisfies the requirement while preserving existing behavior.

Before adding new architecture, utilities, components, dependencies, or abstractions:

1. Check whether an existing implementation already solves the problem.
2. Reuse existing project conventions where practical.
3. Avoid duplicating functionality.
4. Avoid unrelated refactors.

Do not change public component APIs, routes, shared contracts, or behavior unless the task requires it.

Do not rewrite working code solely for stylistic preference.

---

## Repository Boundaries

Keep responsibilities in their appropriate layer.

Shared application infrastructure belongs under `resources/js/` using the `@/` alias.

Feature-specific implementation should remain inside its owning feature or plugin unless it is genuinely reusable across the application.

This is Laravel + Inertia, not SvelteKit. Laravel owns routes; Inertia pages live under `resources/js/pages`. Do not add SvelteKit dependencies.

Do not move feature-specific logic into global files simply to make it accessible.

When working inside a plugin, follow the nearest plugin-specific `AGENTS.md` if one exists.

---

## Shared UI Components

Before creating UI markup that duplicates an existing reusable component, inspect:

```txt
resources/js/components/ui
```

Prefer existing shared components when they already provide the required behavior.

Examples include:

```txt
Button
Card
Badge
Input
Modal
Alert
DataTable
Pagination
Toast
Dropdown
Tabs
```

Plugin-specific or feature-specific UI may remain inside its owning feature when it is not intended to be a global Ovenoz component.

Keep official shadcn-svelte primitives and reviewed compatibility fixes in `resources/js/components/ui`. Application compositions belong in `components/shared` or `components/features`; DataTable belongs in `components/shared`.

Each UI catalog category owns a complete page in `resources/js/pages/ui/components`. Register its exact page and slug in `resources/js/lib/ui-catalog.json`; never infer page paths from request parameters or restore a generic preview loader. Catalog routes require the existing `auth`, `verified`, and `can:access-admin` middleware.

Use the official shadcn-svelte CLI and review generated differences before overwriting components. Preserve Bits UI focus, keyboard, dismissal, binding and form behavior. Record intentional registry differences in `docs/frontend-components.md`.

Do not create a new global UI component when an existing component can reasonably be extended without breaking its public API.

---

## Svelte Rules

Use Svelte 5 syntax and patterns already used by the project.

Prefer runes and current Svelte APIs.

For component props, follow existing Svelte 5 conventions such as:

```ts
let { children } = $props();
```

For snippets:

```svelte
{@render children?.()}
```

Do not migrate unrelated components from older syntax as part of another task.

Keep state local unless it genuinely needs to be shared.

Avoid unnecessary global stores.

Keep component structure and placement explicit in the template. Do not make component rendering or layout dynamically driven when it obscures where components appear; reserve data-driven rendering for displaying database or other runtime values.

---

## TypeScript Rules

Preserve type safety.

Prefer explicit reusable types for shared contracts.

Avoid introducing `any` when a meaningful type can reasonably be defined.

Do not duplicate domain types when an existing type already represents the same contract.

Keep types near the feature that owns them unless they are shared application contracts.

---

## Font Rules

Prefer local WOFF2 assets when the project already provides them.

Do not add unnecessary font preloads.

A preload path must match its corresponding `@font-face` source.

Preserve the configured Ovenoz font stack unless the task explicitly changes typography.

Do not modify font-loading behavior as part of an unrelated UI task.

---

## Accessibility

Do not remove existing accessibility behavior.

Preserve relevant:

- ARIA attributes
- keyboard interaction
- focus management
- semantic elements
- screen-reader helpers

Icon-only interactive controls must have an accessible name.

Interactive components must remain keyboard usable.

Preserve Inertia navigation accessibility and visible focus indicators.

---

## Security

General Principles

- Follow secure-by-default design.
- Apply least privilege to users, services, database roles, containers, tokens, and infrastructure.
- Deny access by default unless authorization is explicitly granted.
- Treat all external input as untrusted.
- Never rely on frontend checks as a security boundary.
- Prefer framework-provided security mechanisms over custom implementations.
- Do not implement custom cryptography, session management, password hashing, CSRF protection, or authentication protocols unless explicitly required.

Authentication

Fuyutsuki uses server-side session authentication.

- Authentication must be enforced by Laravel.
- Do not store authentication tokens in localStorage or sessionStorage.
- Regenerate the session ID after successful authentication.
- Do not expose session identifiers to frontend JavaScript.
- Production cookies must use appropriate Secure, HttpOnly, and SameSite settings.
- Authentication endpoints must use rate limiting.
- Passwords must use Laravel-supported password hashing APIs.
- Never store or log plaintext passwords.

---

## Minification and Obfuscation

Production minification is expected.

JavaScript obfuscation is not the default strategy and must not be presented as a security mechanism.

Do not add or modify obfuscation behavior unless explicitly requested.

Do not change Vite production minification settings without a demonstrated requirement.

Avoid forcing deprecated or incompatible Vite configuration.

---

## Performance

Avoid importing large dependencies globally when only one route or feature needs them.

Prefer feature-level or route-level loading for heavy functionality such as:

- editors
- charts
- large table libraries
- search engines
- rarely used utilities

A Vite chunk-size warning is not automatically a build failure.

Do not silence chunk warnings by simply increasing the warning threshold.

When performance work is specifically requested, inspect the relevant bundle or dependency before changing code.

For broader performance work, consult:

```txt
docs/performance.md
```

Do not perform speculative optimization unrelated to the requested task.

---

## Dependencies

Do not add dependencies when existing project functionality can reasonably solve the problem.

When a new dependency is required:

- verify that it is compatible with the current stack
- prefer actively maintained packages
- keep its usage scoped
- avoid overlapping libraries providing the same purpose

Use the package manager rather than manually editing dependency lock data.

Do not upgrade unrelated dependencies as part of a feature or bug fix.

---

## Validation

For code changes, run:

```bash
npm run check
npm run build
```

A task is not complete if it introduces:

- TypeScript errors
- Svelte errors
- production build failures
- unintended route changes
- unintended responsive regressions
- broken accessibility behavior
- exposed secrets

For changes that specifically depend on production runtime behavior, use the existing preview workflow when useful.

Validate the affected area rather than performing unrelated repository-wide refactoring.

---

## Multi-Agent Collaboration Policy

### Roles

- Main Codex: coordinator and final decision-maker.
- developer: implements approved changes.
- code_reviewer: reviews correctness and maintainability.
- security_reviewer: reviews security-sensitive changes.

## Multi-Agent Execution Policy

### Coordinator

Main Codex owns task scope, delegation,
integration, verification, and final reporting.

### Delegation

- Trivial changes: Main Codex works directly.
- Complex implementation: Delegate to Developer.
- Significant changes: Request Code Reviewer.
- Security-sensitive changes: Request Security Reviewer.
- Independent reviews may run in parallel.
- Do not spawn agents merely to satisfy a workflow.

### Collaboration

- Assign explicit objectives and file ownership.
- Avoid simultaneous edits to the same files.
- Reviewers remain read-only.
- Share concise evidence, not entire transcripts.
- Main Codex resolves conflicting recommendations.

### Verification

- Test changed behavior before requesting reviews.
- Reviewers identify reproducible problems.
- Fix confirmed issues, then rerun relevant checks.
- Report failed, skipped, and unverified tests.
- Do not declare completion based on agent consensus.

### Safety

- Never commit, merge, deploy, or modify secrets
  without explicit authorization.
- Never execute destructive operations automatically.
- Respect existing security and architecture contracts.

---

## Task Completion

Before finishing:

1. Confirm the requested behavior is implemented.
2. Confirm the affected code follows applicable repository rules.
3. Run the required validation.
4. Report relevant changes and validation results.
5. Mention remaining limitations only when they materially affect the requested task.

Do not claim something was tested if it was not tested.

Do not create unrelated documentation, refactors, migrations, or cleanup unless requested.

---

## Project MVP

This project should met following criteria:

1. App should able to be installed directly in VPS or using platform sevices (like Coolify).
2. Security is top priority and app should follow OSWAP rules.
3. Goals for this project configurable RBAC, flexible System configuration, able to add business feature.
