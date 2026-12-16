# UI/UX feedback log

The owner's feedback on the site, newest first. Read it before design work; add to it whenever new feedback arrives.

**Adding an entry:** record what the owner said (quoted or closely paraphrased), what changed, and a status: `open`, `done, awaiting review`, `approved` or `rejected`. Only the owner approves. Keep rejected ideas so they aren't proposed again. Put an agent's own ideas under "Suggestions", never under feedback.

## 2026-12-16: Social preview image and shorter mobile explorer

**Owner said**

- Picked two of the proposed improvements: "Go ahead with the social preview image and shorter mobile explorer"

**Changed** (status: done, awaiting review)

- Social preview: `public/og-image.png` (1200×630), made from `src/pages/og-image.astro` with `npm run og:image` while the dev server runs. It reuses the real hero demo, so re-export after changing the hero. `og:image` and `twitter:image` now point at it, with alt text; blog posts are `og:type` article
- System explorer on phones: the step list is hidden (only when JavaScript runs), because the sticky bar already shows the current step. Previous and next buttons and a "Step 2 of 5" readout replace it. About 550px shorter on the home page; desktop unchanged
- Home explorer intro: "pick any step" became "step through it", which fits both layouts

## 2026-12-16: Senior UI/UX review

**Owner said**

- "Check my portfolio, I want to improve ui ux like senior ui ux designer. Check current design and update the ui ux if needed."

**Changed** (status: done, awaiting review)

- Home order: case studies now come straight after the hero, and "Follow a payment" follows them as a zoom into one project. Recruiters see proof of work one scroll sooner, which matters most on phones, where the explorer is very tall
- Proof row under the hero: larger display numbers with dividers, two columns on phones; the label is now the `dt` and the number the `dd`
- Project card flow chips: the arrow now sits before each chip, so a wrapped row no longer ends in a dangling arrow
- "What I build": the near-black experience slab became a quiet bordered panel with a "Currently" label, the only heavy block on the light page. Stack lines are grey, so blue keeps meaning link or traced path

## 2026-12-12: Show that I develop with AI

**Owner said**

- "Now AI era, everyone use AI to build their products", so add somewhere that "I use AI for my development work", so HR and clients will know

**Changed** (status: done, awaiting review)

- Home: new section "I build with AI, and I own the result", plus a line in the hero intro
- Resume page and PDF: new "AI-Assisted Development" skill line
- To confirm: the stages in `aiWorkflow` were drafted by an agent. Claude Code is the only tool named; add others the owner uses

## 2026-12-12: A new hero

**Owner said**

- The current hero "seems ok", but "I want something new"
- It should attract clients, and UI/UX designers should like it

**Changed** (status: done, awaiting review)

- Hero: usable checkout demo with the API and database layers behind it in 3D
- Headline larger, in a new display font (Host Grotesk) also used for page and section headings
- Intro shortened; "Recent work at a glance" moved from a side panel to a row under the hero

**Takeaway:** "ok" is not the goal. For key sections, propose a distinct idea tied to the content, not another round of polish.

## 2026-12-12: Something more interesting

**Owner said**

- After committing the first refresh: "update something (e.g. better clean UI/UX) more interesting on my portfolio"

**Changed** (status: done, awaiting review)

- Case studies: the static diagram and separate step lists became one playable system explorer
- Home: new "Follow a payment through the system" section after the hero
- Diagram: five colours replaced by icons, with blue kept for the active path
- To confirm: the `path` of each step in `src/data/portfolio/projects.ts` was inferred by an agent from the existing step text

## 2026-12-12: Modern, clean refresh

**Owner said**

- "Improve my portfolio website like modern and clean"
- "Update some pattern background on home page"
- "Add some micro interaction if possible"
- Keep a skill file so future AI agents have a reference for the portfolio, and keep UI/UX feedback in a `.md` file as part of the workflow

**Changed** (status: done, awaiting review)

- Home background: dot grid with wires, travelling pulses and a cursor highlight
- Micro-interactions: project flow chips, sliding nav underline, copy-email button, button press
- Cleaner home page: single-colour section headings, writing as a list, contact as one panel, aligned project cards
- Fixes found on the way: white flash when loading dark mode, grey box behind the dark nav, squeezed footer and fixed 2025 year, lagging card hovers on Blogs and Contact, hidden placeholder articles in the home page HTML, closed mobile menu reachable by keyboard

## Suggestions (from agents, not yet requested)

- Real product screenshots in case studies (needs screenshots the owner may show)
- A summary box (role, team, timeline, result) at the top of each case study (needs facts from the owner)
- Trust signals: one or two real quotes, plus timezone overlap near the contact panel
- Pin 2–3 posts in the home writing list so the newest off-topic post isn't first
- Optional: a /uses page; a ⌘K command menu

## Entry template

```md
## YYYY-MM-DD: Short title

**Owner said**
- "..."

**Changed** (status: open)
- ...
```
