# UI/UX feedback log

The owner's feedback on the site, newest first. Read it before design work; add to it whenever new feedback arrives.

**Adding an entry:** record what the owner said (quoted or closely paraphrased), what changed, and a status: `open`, `done, awaiting review`, `approved` or `rejected`. Only the owner approves. Keep rejected ideas so they aren't proposed again. Put an agent's own ideas under "Suggestions", never under feedback.

## 2026-12-18: Too much blue in the phone hero

**Owner said**

- "The hero section seems lot of blue color. Is it ok or we try to think new?"

**Changed** (status: done, awaiting review)

- Verdict: the layout stays; the colour weighting was wrong. Headline phrase, main button, Pay, a solid blue API row and a full-blue approval screen were all blue at once, so nothing stood out, and a permanently blue row broke the "blue = where the request is" rule
- Phones: API and Database rows are neutral (white with a grey border, slate in dark), like the explorer's node cards. A row turns blue only while the request is in it. Wires are grey; only the travelling dot is blue
- Phones: the approval screen keeps the card's own colour with a blue tick; "New sale" is a quiet grey button
- Desktop 3D stack unchanged (the blue API layer is mostly hidden behind the phone there)
- Owner then asked for the same approval screen on desktop: "yes update desktop approval screen too". All sizes now open the approval on the card's colour with a blue tick and a grey "New sale" button; it still opens out from the Pay button

## 2026-12-18: More interesting hero on phones

**Owner said**

- "In my portfolio, mobile view seems ok, but not good, could make this some more interesting hero section?"

**Changed** (status: done, awaiting review)

- Found: on phones the API and database layers shrank to blank slabs with sideways labels, so pressing Pay wrote log lines nobody could see, and the stack sat off to the left
- Phones (≤640px): the layers now fan out *above* the phone instead of beside it. Each strip shows its name and newest log line, so paying visibly goes through API (`POST /sale`, `card auth ok`) and lands in the database (`#1043 $12.80`)
- Stack centred and wider (up to 296px), phone a little shorter; a busy layer hops less so it doesn't cover the one behind
- Tablet and desktop unchanged

## 2026-12-18: More interesting hero on phones

**Owner said**

- "Mobile view seems ok, but not good, could make this some more interesting hero section?"
- On a first attempt (layers fanned out above the 3D phone, each showing its newest log line): "Not good, think and try new design if needed"

**Changed** (status: done, awaiting review)

- Rejected: keeping the 3D stack on phones and rearranging it. There is no room for depth at that width, so the layers become coloured tabs, and a large phone mock-up on a real phone looks like a screenshot
- Phones (≤640px) now get a flat system diagram instead of the 3D stack: the checkout card on top, a wire from the Pay button down to an API row and a Database row, each showing its newest log line. The rows slide out from under the card on load, and a faint pulse runs down the wires (like the background wires)
- Paying sends the request down the wire; each row lights up and logs its line (`card auth ok`, `#1043 $12.80`), then the approval screen opens
- Demo is ~70px shorter on phones. Caption is now "Press Pay and follow the request through the system" (all sizes)
- Tablet and desktop unchanged

**Owner said** (after the redesign)

- "Now ok". But first-time visitors "see and go to next section without aware of click Pay button action", so instruct them better

**Changed** (status: done, awaiting review)

- First visit, all sizes: the "Card reader ready" line becomes a blue pill, "↓ Try it: tap Pay" ("click Pay" with a mouse), and a ring pulses out from the Pay button
- Both go away once the visitor pays, and stay away on later visits (`hero-demo-paid` in localStorage). JavaScript only, since the demo needs it
- `HeroDemo` takes `hint={false}`; the social preview image uses it so the hint never appears there

**Owner said:** "Check and fix minor ui fix on mobile view"

**Changed** (status: done, awaiting review)

- Phone demo card now lines up with the text's left edge (it was centred, about 30px in, once wider than its max width)
- The ring pulsing out from Pay looked like a stray border when caught mid-pulse; replaced with a light sweep inside the button
- The pill's arrow bobbed below the text line; it now bobs evenly around the centre

## 2026-12-17: Sharper app screenshots

**Owner said**

- "The recent images should be good quality. check and update if needed"

**Changed** (status: done, awaiting review)

- Found: sources had been scaled to 1920px and the largest served size was 1600px, so retina screens (which need ~1900px for the ~944px gallery) upscaled them and small UI text looked soft
- Sources restored to the original 2560px, losslessly recompressed (smaller than before)
- Served sizes now 640–2560px at quality 85 (AVIF/WebP), with `sizes` matching the real gallery width. Largest files 110–340 KB; only the screen in view loads
- "Open full size" now opens the 2560px original

## 2026-12-17: Light grey page background

**Owner said**

- "Use body bg #f5f5f7 for better content view"

**Changed** (status: done, awaiting review)

- Light mode: body is now #f5f5f7 (new `--color-page` token); `--color-bg` stays white as the surface colour for buttons, the hero phone and diagram nodes. Dark mode unchanged
- Panels that were transparent or `gray-50` are now white so they stand out: capability cards and the "Currently" panel, contact panel, system explorer, case study problem/role and decision cards, the /projects footer panel and the /contact panel
- Scrolled nav and the background pattern's wire nodes match the new grey

## 2026-12-17: App screens on the home page

**Owner said**

- "Inside the app looks ok, but I needed for home page. HR or clients mostly land in home page."

**Changed** (status: done, awaiting review)

- Home: new "Apps I've shipped" section straight after the hero (`home/AppShowcase.astro`). A Mobile POS / Driver app switch (tabs with arrow-key support), then the same screen gallery as the case studies, plus a "How it's built" link to each case study. Without JavaScript both apps are shown one after the other
- Home screens load lazily, so the hero stays the first thing to load
- Section order is now hero → apps → case studies → follow a payment → …

## 2026-12-17: Real app screenshots in case studies

**Owner said**

- "Can you check the screenshots in below folder and try to showcase on my portfolio for better ui ux" (the Play Store screenshot folders for the POS and driver apps)

**Changed** (status: done, awaiting review)

- New "Inside the app" section near the top of the Mobile POS and Driver App case studies: screens in a tablet frame, in the order people use them, with numbered tabs (styled like the flow chips), previous/next arrows from `sm` up, swipe on phones and arrow keys. Click a screen to open it full size. Without JavaScript it is a plain swipeable strip
- POS: catalogue, order, payment, store menu. Driver: routes, load sheet, inspection, route map, delivery stop. Only example-data screens were used. Left out: Invoice History, Invoice Details and Search Customer (a real colleague's name, email and phone), the login screen (client logo only) and the `Screenshot_*` files (Android home screen)
- Sources are scaled to 1920px in `src/assets/screens/<slug>/`; Astro serves AVIF/WebP at 480–1600px
- To confirm: captions describe what each screen shows; check they match how the apps are really used. Also confirm the client is fine with the product UI being shown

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

## 2026-12-18: Footer back-to-top arrow did nothing

**Owner said**
- "My portfolio has up arrow on footer, but it doesn't work."

**Changed** (status: done)
- The link pointed at `#top`, but no element had that id. `<body>` now has `id="top"` (works without JS), and a small script in `Footer.astro` scrolls smoothly to the top (instantly with reduced motion) and keeps `#top` out of the URL.

## 2026-12-18: Footer colophon looked off-centre

**Owner said**
- "The bottom text seems not center (Built with Astro and Tailwind CSS), check it update or remove keep footer space."

**Changed** (status: done)
- The colophon was centred; the social icons above it were not (`justify-between` with uneven side blocks pushed them left). Removed the "Built with Astro and Tailwind CSS" line and made the footer row a `1fr auto 1fr` grid from `md` up so the icons sit at the true centre. Then, at the owner's request ("add space after the thiruna.com row, so the user feels they reached the bottom"), raised the bottom margin from `mb-12` to `mb-24 md:mb-32`.

## Suggestions (from agents, not yet requested)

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
