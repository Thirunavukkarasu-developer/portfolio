---
name: portfolio-ui
description: Design system, file map and working rules for this portfolio site (thiruna.com, Astro + Tailwind v4). Use before changing any page, component, style, animation, background pattern or copy in this repo, and whenever the owner gives UI/UX feedback.
---

# Portfolio UI

Portfolio of a senior full stack developer. Audience: recruiters and clients deciding quickly whether to get in touch. Direction: **modern, clean, calm**, with one idea running through it: *requests travelling through a system*. The background wires and the project card flow chips both express it.

## Workflow

1. Read [ui-ux-feedback.md](ui-ux-feedback.md). The owner's feedback there overrides this file.
2. Make the change using the rules below.
3. Verify: `npm run build`, then view the page in light and dark at about 390, 768 and 1440px. Check for horizontal overflow, keyboard focus and reduced motion.
4. If the owner gave UI/UX feedback, add it to `ui-ux-feedback.md` in the same change. If it alters a rule, update this file too.

`npx astro check` reports 2 known errors in `workers/blog-engagement` (missing Cloudflare types). Anything else is new.

## How AI use is presented

The owner wants HR and clients to know they develop with AI. Message: AI speeds up the work, the owner makes the decisions and answers for the result. Mention it in the hero intro, its own home section and the resume skills. Name only tools the owner really uses, and never claim speed-up numbers without a source. No sparkle icons or "AI-powered" badges.

## Where things live

| What | File |
| --- | --- |
| All facts: profile, projects, experience, skills | `src/data/portfolio/`, one file per topic (also feeds the resume) |
| Colour tokens, buttons, shared interactions | `src/styles/global.css` |
| Home section order | `src/components/home/Home.astro` |
| "I build with AI" section | `src/components/home/AiSection.astro`, text in `src/data/portfolio/ai-workflow.ts` |
| Hero: headline, work summary | `src/components/home/HeroSection.astro` |
| Hero: 3D checkout demo | `src/components/home/HeroDemo.astro` |
| Home background pattern | `src/components/home/SystemPattern.astro` |
| Playable architecture diagram | `src/components/project/SystemExplorer.astro` (player), `ArchitectureDiagram.astro` (boxes) |
| Home "Apps I've shipped" (screens, right after the hero) | `src/components/home/AppShowcase.astro`, shows every project with `screens` |
| Case study screenshots ("Inside the app") | `src/components/project/ScreenGallery.astro`, images in `src/assets/screens/<slug>/`, listed in `screens` in `projects.ts` |
| Project card (home and /projects) | `src/components/project/ProjectCard.astro` |
| Nav and theme toggle (React island) | `src/components/layout/NavBar.tsx` |
| Theme set before first paint | inline script in `src/layouts/Layout.astro` |
| Blog posts | `src/content/blogs/*.md` |
| Printable resume | `src/pages/resume.astro`, exported to `public/Thirunavukkarasu_E.pdf` |
| Social preview image | `src/pages/og-image.astro`, exported to `public/og-image.png` with `npm run og:image` (reuses the hero demo, so re-export after hero changes) |

Never invent metrics, clients or dates. Take facts from `src/data/portfolio/`; ask when one is missing.

`docs/archive/` is history. Parts contradict the current design (they remove the availability badge and second hero button, which the owner later brought back).

### Where new files go

- Components: in the folder for their area (`layout`, `home`, `project`, `resume`, `blog`), not loose in `src/components/`.
- Pages with sub-pages: a folder with `index.astro`, like `pages/projects/`.
- Markdown: plans in `docs/plans/`, finished ones in `docs/archive/`, agent guidance in this skill. Only `README.md` stays at the root.
- Imports: `./` inside the same folder, `@/` for everything else.

## Visual rules

- **Colour:** one accent, blue (`blue-600` light, `blue-400` dark), on neutrals. Green is only for the availability badge. Use `slate` for dark borders and surfaces.
- **Page and surfaces (light):** the body is `--color-page` (#f5f5f7); cards and panels sit on it in white (`bg-white`, or `--color-bg` in CSS) with a `gray-200` border. Don't put `bg-gray-50`/`gray-100` panels straight on the page: they vanish into it. Dark mode uses slate-900 for both.
- **Both themes:** every colour needs a dark value. Dark mode is the `.dark` class on `<html>`.
- **Type:** Host Grotesk (`--font-display`) for `h1`, `h2` and large numbers; Roboto for everything else; Roboto Mono only for small metadata. The resume stays all Roboto to match its PDF. One blue phrase (`.gradient-text`) in a page's `h1`; section `h2`s stay a single colour, in sentence case.
- **Layout:** `max-w-5xl mx-auto px-5 sm:px-6 lg:px-8`. Sections are `space-y-24 md:space-y-28` apart. Cards `rounded-2xl`, buttons `rounded-lg`.
- **Not everything is a card:** projects are cards, writing is a ruled list, contact is one panel.
- **Buttons:** `.btn-primary` (one per view) and `.btn-secondary`. Don't rebuild them from utilities.

## Hero

The headline made into an object: "production apps, plus the backends behind them". A working checkout screen sits in front, with the API and database stacked behind it in 3D. Headline and demo tell one story, so change them together.

- On load the phone opens into its layers. Hovering "the backends behind them" pulls them further apart. Paying sends a request back through each layer, which logs a line.
- The shop, prices and log lines are invented and marked "Demo". Keep it that way; never show client data.
- Layout is driven by `--w`, `--gap` and `--depth` on `.scene`, set per breakpoint. After changing them, check 360, 390, 768, 1024, 1280 and 1440px: the database layer must not be cut off at rest.
- Phones (≤640px) don't get the 3D stack: it becomes a flat diagram, the checkout card with a wire down to API and Database rows, each showing its newest log line. Rows are neutral and turn blue only while the request is in them; the approval screen stays on the card colour at every size (the owner found the all-blue version too much). The owner rejected a 3D stack squeezed onto phones; don't bring it back.
- First visit: a "Try it: tap Pay" pill and a light sweep across Pay, until the visitor pays once (`hero-demo-paid` in localStorage). The social preview passes `hint={false}`.
- The stack turns toward the pointer but holds still while the pointer is on the demo, so buttons don't move under it.

## Background pattern

- Home only: the full pattern behind the hero, and `.dot-surface` as a quiet echo in the contact panel. Other pages stay plain.
- Dots and wires share a 24px grid. Wire coordinates are measured from the horizontal centre: `x = 24n`, `y = 24n + 12`.
- Wires start behind the hero demo and show from `lg` up. If the demo moves or changes size, check they still emerge from behind it.
- Colours are the `--pattern-*` tokens. Keep dots fainter behind text.

## System explorer

The site's signature feature: press play and a request moves through the architecture, one step at a time. It is on every case study page, and on the home page with the first mobile POS flow (`home/SystemSection.astro`).

- Content comes from `caseStudy.layers` and `caseStudy.flows` in `src/data/portfolio/projects.ts`. Each step has `text`, `path` (node labels in travel order) and optional `also` (highlighted, not on the line).
- Labels must match a node exactly; the build fails on a typo. Paths are claims about real systems, so have the owner confirm new ones.
- It never autoplays. Without JavaScript it stays a full diagram and numbered list.
- Node kinds are shown by icon. Blue means "on the traced path" and nothing else.
- Node cards must stay opaque, because the line runs behind them.
- On phones the controls stick to the bottom of the screen and show the current step, with previous and next buttons, so the step list is hidden there once the script runs. Sticky breaks if an ancestor gets `overflow: hidden`.

## Screenshots

- Only screens with example data. Before adding one, look for real names, emails, phone numbers or client logos, and leave it out if you find any.
- Order them as a user moves through the app; one short label and one caption each, plus real alt text.
- Keep one aspect ratio per gallery (the frame and arrow overlay assume 16:10). Keep sources at full resolution (2560px), only recompressed losslessly: the gallery is ~944px wide, so retina screens need ~1900px. `ScreenGallery` serves AVIF/WebP from 640 to 2560px at quality 85; UI text blurs at lower settings.

## Micro-interactions

Each one should give feedback or show how something works.

| Interaction | Where |
| --- | --- |
| Pulses travel along wires; dots light up near the cursor | `SystemPattern.astro` |
| Request hops through the flow chips on card hover or focus | `.flow-step` in `global.css` |
| Underline slides to the current nav item between pages | `nav-underline` view transition in `global.css` |
| Use the checkout and pay; layers open on load | `HeroDemo.astro` |
| Play a request through the diagram | `SystemExplorer.astro` |
| Copy email: icon becomes a tick, label says "Copied" | `ContactSection.astro`, `.copy-btn` |
| Buttons compress on press; arrows nudge in their direction | `global.css`, `group-hover` utilities |

- 150 to 300ms for feedback. Animate `transform`, `opacity` and colour.
- Prefer CSS. Use a small `<script>` before a React island, and add no animation library.
- Honour `prefers-reduced-motion` (global guard at the end of `global.css`). Content must be visible without JavaScript.
- No scroll-triggered fade-ins: they delay content.
- Don't use Tailwind `delay-*` to stagger entrances. It sets `transition-delay`, which makes hovers lag.
