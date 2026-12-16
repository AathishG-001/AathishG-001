# Source review record

The following user-supplied sources were reviewed for patterns relevant to this GitHub profile README rebuild. Their repositories were not copied wholesale into the profile project.

## Adopted guidance

- `https://github.com/bergside/awesome-design-skills` — tokenized design systems, bento/card hierarchy, restrained palette, spacing rhythm, accessibility, and QA checklists.
- `https://github.com/cathrynlavery/diagram-design` — self-contained SVG composition, static-first animation, light/dark tokens, reduced motion, and render validation.
- `https://github.com/heydamir/unslop` — audit-first design review, anti-slop rules, quiet chrome, one focal accent, and deliberate motion.
- `https://github.com/heygen-com/hyperframes` — `<picture>` light/dark switching and deterministic, self-contained asset patterns.
- `https://claude.com/marketplace/plugins/frontend-design` — subject-specific visual direction, deliberate typography, limited palette, and self-critique.
- `https://github.com/pbakaus/impeccable` — typography, motion, reduced-motion, contrast, and detector-style validation principles.
- `https://github.com/imgly/agent-skills` — version pinning, retrieval-first implementation, and explicit compatibility checks.
- `https://github.com/tt-a1i/archify` — JetBrains Mono, semantic tokens, tonal surfaces, light/dark parity, and export-safe SVG patterns.
- `https://github.com/nexu-io/open-design` — inline SVG/CSS animation, no external runtime dependency, deterministic frame thinking, and GitHub-like token references.
- `https://github.com/niazmorshed2007/reanimate` — reference-driven motion inspection and comparison-based validation.
- `https://github.com/nutlope/hallmark` — no invented metrics, visible static fallback, dark-mode token derivation, and motion/accessibility quality floor.
- `https://github.com/21st-dev/magic-mcp` — reference-first review and a practical UI QA checklist.

## Scope checks

The remaining supplied repositories were checked for public scope and applicability: `https://github.com/lucasmarkes/hairline`, `https://github.com/emilkowalski/skills`, `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill`, `https://github.com/vercel-labs/agent-skills`, `https://github.com/arvindrk/extract-design-system`, and `https://github.com/dietrichgebert/ponytail`. They provide general frontend/design-agent guidance, React/DOM effects, design intelligence, web-design guidelines, token extraction, or code-minimization principles; none is a direct GitHub profile-card generator. They were not added as runtime dependencies.

## Why the repositories are not bundled

Bundling arbitrary agent repositories would add unrelated runtimes, network services, licenses, and maintenance burden to a small GitHub profile project. The final package instead contains only the reproducible implementation and the relevant open-source dependencies: `sharp`, `simple-icons`, `subset-font`, and JetBrains Mono under its font license. The package includes `THIRD-PARTY-NOTICES.md` for attribution and review.
