// ─────────────────────────────────────────────────────────────
// Single source of truth for the portfolio site AND the resume.
// Edit facts here; /, /projects, /projects/[slug], /my-resume and
// /resume (the print/PDF version) all read from this file.
// ─────────────────────────────────────────────────────────────

export type NodeKind = "client" | "service" | "data" | "external" | "device";

export interface ArchNode {
  label: string;
  detail?: string;
  kind: NodeKind;
}

export interface ArchLayer {
  name: string;
  nodes: ArchNode[];
}

export interface FlowStep {
  text: string;
  /** Node labels the step visits, in travel order. The explorer draws a line through them. */
  path: string[];
  /** Nodes involved but not on the line. */
  also?: string[];
}

export interface Flow {
  title: string;
  steps: FlowStep[];
}

export interface Decision {
  title: string;
  why: string;
}

export interface CaseStudy {
  /** One-line problem statement: what the business needed. */
  problem: string;
  /** What I personally owned. */
  role: string;
  /** Left → right: who calls whom. */
  layers: ArchLayer[];
  /** Numbered end-to-end flows through the system. */
  flows: Flow[];
  /** Key design decisions / trade-offs and why. */
  decisions: Decision[];
}

export interface Project {
  slug: string;
  title: string;
  company?: string;
  category: string;
  /** My role, for projects outside a listed employer. */
  role?: string;
  period?: string;
  description: string;
  highlights?: string[];
  image?: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  caseStudy?: CaseStudy;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

// ── Profile ──────────────────────────────────────────────────
export const profile = {
  name: "Thirunavukkarasu E",
  headline: "Senior Full Stack Developer",
  tagline: "React · React Native · Node.js · TypeScript",
  // TODO(confirm): first project Apr 2018, so "7+" is conservative.
  yearsExperience: "7+",
  // TODO(confirm): add your city so recruiters and screening tools can match location filters.
  location: "India · Open to remote",
  email: "thiruna.developer@gmail.com",
  // TODO(optional): add a phone number for the PDF resume, e.g. "+91 9xxxx xxxxx".
  phone: "",
  website: "thiruna.com",
  linkedin: "linkedin.com/in/thiruna-developer",
  github: "github.com/Thirunavukkarasu-developer",
  summary:
    "Senior Full Stack Developer with 7+ years building production web, mobile and backend systems with React, React Native, Node.js and TypeScript. Shipped card-present payments (Stripe Terminal M2) in two React Native apps, built a multi-tenant Node.js messaging backend (email campaigns, Twilio SMS, Klaviyo sync), and led an Angular 9 → 17 SSR upgrade. Strong in system design, performance tuning, production debugging, observability and mobile app security.",
};

export const skillGroups: { name: string; items: string[] }[] = [
  { name: "Languages", items: ["TypeScript", "JavaScript (ES6+)", "SQL", "GraphQL", "HTML5", "CSS3"] },
  { name: "Frontend", items: ["React", "Next.js", "Angular (SSR / Universal)", "RxJS", "Tailwind CSS", "Material UI", "Responsive UI"] },
  { name: "Mobile", items: ["React Native", "iOS", "Android", "React Query", "Realm", "NativeWind", "Electron"] },
  { name: "Backend", items: ["Node.js", "Express.js", "REST APIs", "Socket.IO", "Apollo GraphQL", "Job scheduling", "Webhooks"] },
  { name: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB", "Multi-tenant data design"] },
  { name: "Payments & Integrations", items: ["Stripe (Terminal, Connect, PaymentIntents)", "Twilio", "Klaviyo", "Amazon SES", "Gmail / Microsoft 365 SMTP", "Google Maps & Routes API", "Shopify API", "Zoom / MS Teams / Webex APIs"] },
  { name: "DevOps & Quality", items: ["Git", "GitHub", "Docker", "AWS", "CI/CD", "Sentry", "TrackJS", "Jira", "Agile / Scrum"] },
  { name: "Engineering", items: ["System design", "Performance optimization", "SSR caching", "Framework migration", "Production debugging", "Mobile app security"] },
  { name: "AI-Assisted Development", items: ["Claude Code", "Agent skills and project guides", "Reviewing and testing AI-written code"] },
];

// ── How I work with AI ───────────────────────────────────────
// Only name tools and habits that are true today.
export const aiWorkflow = {
  intro:
    "I use AI coding tools in my development work. They take on the repetitive parts, so more of my time goes into design, edge cases and quality.",
  proof:
    "I directed this site's design and built it with Claude Code, using a written design guide and a feedback log kept with the code.",
  stages: [
    { stage: "Planning", ai: "Comparing options and surfacing edge cases", me: "Architecture, scope and trade-offs" },
    { stage: "Building", ai: "First drafts, refactors and repetitive code", me: "What fits the system and what gets rewritten" },
    { stage: "Testing", ai: "Test cases and hunting down bugs", me: "What has to be proven before release" },
    { stage: "Shipping", ai: "Summaries, docs and release notes", me: "Whether it ships, and I answer for it" },
  ],
};

// ── Projects ─────────────────────────────────────────────────
export const projects: Project[] = [
  {
    slug: "mobile-pos",
    title: "Mobile POS with Stripe M2",
    company: "Kliotech",
    category: "Mobile · Payments",
    description:
      "Tablet and phone point of sale for store staff, with split payments over cash, check, saved card, Stripe M2 reader, card hand-key, house account, gift certificates and in-store credit, and invoices that print, email or go out by SMS.",
    highlights: [
      "Integrated the Stripe M2 Bluetooth reader on Android and iOS with Stripe Connect, auto-reconnect and location management",
      "Diagnosed a 5-minute 'Connecting…' hang caused by a mandatory firmware update on a low battery, and added firmware and charge handling",
      "Reworked Quick Sale into a select → pay → invoice flow with partial approvals and double-tap guards",
      "Fixed a card-surcharge double-charge bug and backfilled invoice metadata onto Stripe PaymentIntents",
    ],
    tags: ["React Native", "Stripe Terminal", "NativeWind", "TypeScript"],
    featured: true,
    caseStudy: {
      problem:
        "Store staff needed to take any kind of payment, including several at once on one invoice, from a phone or tablet at the counter or on the shop floor.",
      role: "Owned the payment and checkout flows in the React Native app, from the Stripe reader integration to invoicing.",
      layers: [
        {
          name: "Devices",
          nodes: [
            { label: "Stripe M2 reader", detail: "Bluetooth, card-present", kind: "device" },
            { label: "Barcode scanner", detail: "Camera / hardware", kind: "device" },
          ],
        },
        {
          name: "POS app",
          nodes: [
            { label: "React Native POS", detail: "iOS + Android, NativeWind", kind: "client" },
            { label: "Checkout state", detail: "Split tender, partial approvals", kind: "client" },
          ],
        },
        {
          name: "Backend",
          nodes: [
            { label: "Store API (Node.js)", detail: "Invoices, tenders, connection tokens", kind: "service" },
            { label: "Tenant database", detail: "MySQL, one per store", kind: "data" },
          ],
        },
        {
          name: "External",
          nodes: [
            { label: "Stripe Terminal + Connect", detail: "PaymentIntents per merchant", kind: "external" },
            { label: "Email / SMS / Print", detail: "Invoice delivery", kind: "external" },
          ],
        },
      ],
      flows: [
        {
          title: "Split-tender checkout",
          steps: [
            {
              text: "Staff adds items by barcode, quick keys or product search; the app builds the cart.",
              path: ["Barcode scanner", "React Native POS"],
            },
            {
              text: "The cashier picks a tender (cash, check, saved card, M2 reader, hand-key, house account, gift certificate or store credit) for all or part of the balance.",
              path: ["React Native POS", "Checkout state"],
            },
            {
              text: "For a card, the API creates a Stripe PaymentIntent on the store's Connect account, with the invoice details attached as metadata.",
              path: ["Checkout state", "Store API (Node.js)", "Stripe Terminal + Connect"],
            },
            {
              text: "The M2 reader collects the card. A partial approval leaves the remainder open for the next tender.",
              path: ["Stripe M2 reader", "React Native POS", "Checkout state"],
            },
            {
              text: "Once the balance reaches zero, the invoice is finalised and printed, emailed or sent by SMS.",
              path: ["Checkout state", "Store API (Node.js)", "Email / SMS / Print"],
            },
          ],
        },
        {
          title: "Reader connection",
          steps: [
            {
              text: "The app discovers readers over Bluetooth and registers them to the store's Stripe location.",
              path: ["Stripe M2 reader", "React Native POS", "Stripe Terminal + Connect"],
            },
            {
              text: "Before connecting, it checks the battery and any pending mandatory firmware update.",
              path: ["React Native POS", "Stripe M2 reader"],
            },
            {
              text: "It reconnects automatically after drops, so the cashier never re-pairs mid-sale.",
              path: ["React Native POS", "Stripe M2 reader"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "Guard against double charges at the UI and data level",
          why: "Double-tap guards on pay buttons, plus a fix to the surcharge calculation, stop a slow network from charging a customer twice.",
        },
        {
          title: "Attach invoice metadata to every PaymentIntent",
          why: "Finance can match each Stripe charge to a store invoice without a separate lookup. I backfilled the metadata for historical payments.",
        },
        {
          title: "Treat firmware and battery as part of the connect flow",
          why: "A mandatory update on a low battery caused a silent 5-minute hang. Making that state visible turned a support ticket into a clear on-screen message.",
        },
      ],
    },
  },
  {
    slug: "driver-delivery-app",
    title: "Smart Delivery Driver App",
    company: "Kliotech",
    category: "Mobile · Logistics",
    description:
      "React Native app for delivery drivers: assigned routes, truck load sheets, multi-step vehicle inspection with signature, stop-by-stop delivery, bottle returns and a route summary with odometer and drive time.",
    highlights: [
      "Built the full route lifecycle (load sheet → inspection → start odometer → deliveries → summary) that resumes from the server's current step",
      "Fixed ANR freezes on long routes by splitting the Google Routes path into legs and capping it at 1,500 points",
      "Added gift-certificate serial scanning and validation on delivery, plus PDF/print for load and route sheets",
      "Ported Stripe M2 reader setup and a Quick Sale flow with barcode scanning, quick keys and Solr product search",
    ],
    tags: ["React Native", "TypeScript", "React Query", "Google Maps", "Stripe Terminal", "Sentry"],
    featured: true,
    caseStudy: {
      problem:
        "Drivers run long, multi-stop routes with paperwork at every stage. The app had to guide them step by step, survive crashes and phone restarts, and still take payments on the doorstep.",
      role: "Built the route lifecycle, the map rendering fix, delivery validation and the payment port.",
      layers: [
        {
          name: "Driver",
          nodes: [
            { label: "Driver app", detail: "React Native, iOS + Android", kind: "client" },
            { label: "Stripe M2 reader", detail: "Quick Sale on delivery", kind: "device" },
          ],
        },
        {
          name: "App core",
          nodes: [
            { label: "Route step machine", detail: "Resumes from the server's step", kind: "client" },
            { label: "React Query cache", detail: "Server state, retries", kind: "client" },
          ],
        },
        {
          name: "Backend",
          nodes: [
            { label: "Store API (Node.js)", detail: "Routes, stops, inspections", kind: "service" },
            { label: "Solr search", detail: "Product lookup", kind: "data" },
          ],
        },
        {
          name: "External",
          nodes: [
            { label: "Google Routes / Maps", detail: "Path, legs, ETA", kind: "external" },
            { label: "Sentry", detail: "Crash and ANR reporting", kind: "external" },
          ],
        },
      ],
      flows: [
        {
          title: "Route lifecycle",
          steps: [
            {
              text: "The driver opens the assigned route, and the app asks the server for the route's current step.",
              path: ["Driver app", "Route step machine", "Store API (Node.js)"],
            },
            {
              text: "Load sheet: confirm what is on the truck, with a printable PDF.",
              path: ["Driver app", "Route step machine"],
            },
            {
              text: "Vehicle inspection: a multi-step checklist ending in a signature.",
              path: ["Driver app", "Route step machine"],
            },
            {
              text: "Start odometer and drive timer.",
              path: ["Driver app", "Route step machine"],
            },
            {
              text: "Stop-by-stop deliveries: proof of delivery, bottle returns, gift-certificate serials scanned and validated, and optional Quick Sale on the M2 reader.",
              path: ["Driver app", "Route step machine", "Store API (Node.js)"],
              also: ["Stripe M2 reader"],
            },
            {
              text: "Route summary: end odometer, drive time and a printable route sheet.",
              path: ["Driver app", "Route step machine"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "The server owns the current step, not the device",
          why: "If the app is killed or the phone restarts mid-route, the driver lands back on the right screen with no lost work.",
        },
        {
          title: "Split the map path into legs and cap it at 1,500 points",
          why: "Drawing a full-day route as one polyline froze the UI thread (ANR). Splitting it by leg and capping the points kept the map smooth on low-end Android devices.",
        },
        {
          title: "Validate gift certificates against the server at the door",
          why: "Scanning serials on delivery stops invalid or duplicate certificates before the driver leaves the stop.",
        },
      ],
    },
  },
  {
    slug: "multi-tenant-node-backend",
    title: "Multi-tenant Messaging & Integrations Backend",
    company: "Kliotech",
    category: "Backend · Node.js",
    description:
      "Node.js (Express + Socket.IO) backend with a database per tenant that runs scheduled email campaigns across SES, SMTP, Gmail and Microsoft 365, sends SMS through Twilio, syncs to Klaviyo and serves the Stripe Terminal APIs.",
    highlights: [
      "Built a campaign engine with per-store locks, stale-lock recovery, time-zone-aware scheduling and batching, so transactional email is never stuck behind a large campaign",
      "Resolved a production email freeze and Gmail '454 Too many login attempts' by tuning SMTP pooling, timeouts and throttling",
      "Built Twilio SMS with delivery-status webhooks and fixed the bounced and failed status tracking",
      "Built Klaviyo sync with resumable job windows: contacts, suppressions, customer metrics and preference lists with full reconciliation",
    ],
    tags: ["Node.js", "Express", "MySQL", "Twilio", "Klaviyo", "Stripe"],
    featured: true,
    caseStudy: {
      problem:
        "Many independent stores share one backend. Each needs its own data, its own mail provider and its own campaign schedule, and one store's large campaign must never delay another store's receipts.",
      role: "Built the campaign engine, the Twilio and Klaviyo integrations, and led the fix for a production email outage.",
      layers: [
        {
          name: "Callers",
          nodes: [
            { label: "Web + mobile apps", detail: "POS, driver, storefront", kind: "client" },
            { label: "Provider webhooks", detail: "Twilio delivery status", kind: "external" },
          ],
        },
        {
          name: "API",
          nodes: [
            { label: "Express + Socket.IO", detail: "REST plus real-time events", kind: "service" },
            { label: "Tenant resolver", detail: "Request → store DB", kind: "service" },
          ],
        },
        {
          name: "Workers",
          nodes: [
            { label: "Campaign scheduler", detail: "Per-store locks, time zones", kind: "service" },
            { label: "Klaviyo sync jobs", detail: "Resumable windows", kind: "service" },
          ],
        },
        {
          name: "Data & providers",
          nodes: [
            { label: "MySQL per tenant", detail: "Isolated store data", kind: "data" },
            { label: "SES / SMTP / Gmail / M365", detail: "Pooled, throttled", kind: "external" },
            { label: "Twilio · Klaviyo · Stripe", detail: "SMS, marketing, payments", kind: "external" },
          ],
        },
      ],
      flows: [
        {
          title: "Scheduled campaign send",
          steps: [
            {
              text: "The scheduler wakes and finds the campaigns due in each store's own time zone.",
              path: ["Campaign scheduler", "MySQL per tenant"],
            },
            {
              text: "It takes a per-store lock. Locks left by a crashed worker are detected and recovered.",
              path: ["Campaign scheduler"],
            },
            {
              text: "It loads recipients from that store's database and sends them in batches.",
              path: ["MySQL per tenant", "Campaign scheduler"],
            },
            {
              text: "Each batch goes through the store's provider (SES, SMTP, Gmail or Microsoft 365) over a pooled, throttled connection.",
              path: ["Campaign scheduler", "SES / SMTP / Gmail / M365"],
            },
            {
              text: "It records results per recipient. Transactional email uses its own path, so it never queues behind the campaign.",
              path: ["Campaign scheduler", "MySQL per tenant"],
            },
          ],
        },
        {
          title: "SMS delivery tracking",
          steps: [
            {
              text: "The API sends the SMS through Twilio with a status-callback URL.",
              path: ["Express + Socket.IO", "Twilio · Klaviyo · Stripe"],
            },
            {
              text: "Twilio posts delivered, failed or undelivered events to the webhook.",
              path: ["Twilio · Klaviyo · Stripe", "Provider webhooks"],
            },
            {
              text: "The webhook updates the message record in the right tenant DB, which feeds bounce and failure reporting.",
              path: ["Provider webhooks", "Tenant resolver", "MySQL per tenant"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "A database per tenant",
          why: "Strong data isolation between stores, and a simple per-store backup and restore, in exchange for running migrations across many databases.",
        },
        {
          title: "Locks per store, not one global lock",
          why: "Stores send in parallel, and one slow or large campaign only holds up its own store.",
        },
        {
          title: "Connection pooling, timeouts and throttling per provider",
          why: "Opening a new SMTP login per message triggered Gmail's '454 Too many login attempts' and froze sending. Pooling and rate limits fixed the outage.",
        },
        {
          title: "Resumable sync windows for Klaviyo",
          why: "Large contact syncs can stop part-way and pick up where they left off, with a full reconciliation at the end.",
        },
      ],
    },
  },
  {
    slug: "angular-ssr-storefront",
    title: "Multi-tenant E-commerce Storefront",
    company: "Kliotech",
    category: "Web · Angular SSR",
    period: "Jan 2025 – Dec 2025",
    description:
      "Server-rendered Angular storefront serving many store themes from one codebase. I led its upgrade from Angular 9 to 17 and fixed the SSR stability and performance problems.",
    highlights: [
      "Upgraded Angular 9 → 17 one major version at a time and replaced deprecated libraries (Swiper, AGM → Google Maps, flex-layout) and the legacy Material components (moved to MDC)",
      "Cut SSR CPU load with a per-tenant LRU HTTP cache, TransferState, client-only routes and early 404s for bots and static files",
      "Removed SSR crashes with platform-safe storage services and browser-API guards",
      "Added request-id tracing from Express through Angular to the API to track down 504s",
    ],
    tags: ["Angular 17", "Angular SSR", "Express", "TypeScript", "RxJS"],
    featured: true,
    caseStudy: {
      problem:
        "One storefront codebase serves many stores, each with its own theme and domain. Server-side rendering was slow, used too much memory, sometimes crashed, and ran on a framework eight major versions behind.",
      role: "Led the Angular 9 → 17 upgrade and the SSR performance and stability work. I took over a codebase another team had built.",
      layers: [
        {
          name: "Visitors",
          nodes: [
            { label: "Shoppers", detail: "Browser, hydrated SPA", kind: "client" },
            { label: "Search bots", detail: "Need full HTML", kind: "client" },
          ],
        },
        {
          name: "SSR server",
          nodes: [
            { label: "Express gateway", detail: "Request id, early 404s", kind: "service" },
            { label: "Angular SSR render", detail: "Theme chosen per tenant", kind: "service" },
            { label: "LRU HTTP cache", detail: "Per tenant", kind: "data" },
          ],
        },
        {
          name: "Backend",
          nodes: [
            { label: "Store API (Node.js)", detail: "Catalogue, cart, orders", kind: "service" },
            { label: "MySQL", detail: "Store data", kind: "data" },
          ],
        },
      ],
      flows: [
        {
          title: "Page request",
          steps: [
            {
              text: "A request hits Express, which gives it a request id and resolves the tenant from the domain.",
              path: ["Shoppers", "Express gateway"],
            },
            {
              text: "Bots asking for static files or unknown paths get an early 404, before any Angular rendering.",
              path: ["Search bots", "Express gateway"],
            },
            {
              text: "Angular renders the page. API calls go through the tenant's LRU cache, and the request id is passed to the API.",
              path: ["Express gateway", "Angular SSR render", "LRU HTTP cache", "Store API (Node.js)"],
            },
            {
              text: "Responses are embedded with TransferState, so the browser hydrates without fetching the same data again.",
              path: ["Angular SSR render", "Shoppers"],
            },
            {
              text: "Routes that only make sense in the browser (account, cart) skip SSR and render on the client.",
              path: ["Shoppers"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "Upgrade one major version at a time",
          why: "Every step stayed shippable and testable. I replaced deprecated libraries (AGM, flex-layout, Swiper, legacy Material) at the version where each one broke.",
        },
        {
          title: "Cache per tenant, not globally",
          why: "Stores never see each other's data, and each store's cache warms on its own traffic.",
        },
        {
          title: "Platform-safe services for browser APIs",
          why: "Direct use of localStorage and window crashed the server render. Wrapping them in platform-aware services removed that whole class of crash.",
        },
        {
          title: "One request id from edge to API",
          why: "504s could be traced across Express, Angular and the API in the logs, instead of guessing which layer was slow.",
        },
      ],
    },
  },
  {
    slug: "dive-certification-app",
    title: "Dive Certification & Logbook App",
    company: "Kliotech",
    category: "Mobile · Security",
    description:
      "React Native app for scuba divers and instructors: certifications with offline download, a dive log backed by a Realm local DB with sync, instructor sign-off and facility search. Data comes from GraphQL and REST APIs.",
    highlights: [
      "Fixed the findings of a penetration test: task hijacking, WebView debugging, secure data wipe on logout, snapshot protection, and root and jailbreak detection",
      "Set up Sentry with a PII scrubber, Apollo, REST and Realm error reporting, and source-map upload in CI",
      "Fixed the top crash groups, including Realm migrations, a JSC polyfill and Crashlytics parsing; events per affected user fell from 4.2 to 2.7",
      "Moved facility search to an embedded web portal behind a feature flag, and blocked screenshots on the login screen only",
    ],
    tags: ["React Native", "GraphQL", "Realm", "Sentry", "Android", "iOS"],
    featured: true,
    caseStudy: {
      problem:
        "Divers need their certifications and logbook offline, on a boat with no signal. The app also had to pass a penetration test and stop crashing in the field.",
      role: "Fixed the penetration-test findings, built the observability setup and fixed the top crash groups.",
      layers: [
        {
          name: "App",
          nodes: [
            { label: "Diver / instructor app", detail: "React Native", kind: "client" },
            { label: "Security layer", detail: "Root/jailbreak checks, snapshot block", kind: "client" },
          ],
        },
        {
          name: "On device",
          nodes: [
            { label: "Realm local DB", detail: "Offline dive log + certifications", kind: "data" },
            { label: "Sync queue", detail: "Pushes changes when back online", kind: "client" },
          ],
        },
        {
          name: "APIs",
          nodes: [
            { label: "GraphQL (Apollo)", detail: "Certifications, profile", kind: "service" },
            { label: "REST API", detail: "Logbook, sign-off", kind: "service" },
            { label: "Web portal (embedded)", detail: "Facility search, feature-flagged", kind: "service" },
          ],
        },
        {
          name: "Observability",
          nodes: [{ label: "Sentry", detail: "PII scrubbed, source maps from CI", kind: "external" }],
        },
      ],
      flows: [
        {
          title: "Offline dive log",
          steps: [
            {
              text: "The diver logs a dive on the boat, and it is written to Realm immediately.",
              path: ["Diver / instructor app", "Realm local DB"],
            },
            {
              text: "The sync layer pushes pending entries when the connection returns.",
              path: ["Realm local DB", "Sync queue", "REST API"],
            },
            {
              text: "An instructor signs off the entry, which then syncs back to the diver's device.",
              path: ["Diver / instructor app", "REST API", "Realm local DB"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "Remove all sensitive state on logout",
          why: "A penetration-test finding: a shared device must not keep the previous user's certifications or tokens.",
        },
        {
          title: "Block screenshots only where it matters",
          why: "Snapshot protection on the login screen satisfied the security finding without stopping divers from sharing their own certification card.",
        },
        {
          title: "Scrub PII before it reaches Sentry",
          why: "Full error context from Apollo, REST and Realm, without sending personal data to a third party.",
        },
      ],
    },
  },
  {
    slug: "letsving",
    title: "LetsVing – Video Conferencing Platform",
    category: "Web · Video",
    role: "Full Stack Developer",
    period: "Jan 2022 – Sep 2024",
    description:
      "Video-conferencing web and desktop app for large hall sessions such as medical presentations, integrating Zoom, Google Meet, MS Teams, Webex and JioMeet.",
    highlights: [
      "Integrated five meeting platforms (Zoom, Google Meet, MS Teams, Webex, JioMeet) into one product",
      "Built an admin dashboard with reporting, and reusable UI components",
      "Developed backend APIs with Node.js and MongoDB",
      "Worked on the Electron desktop application",
    ],
    tags: ["React", "Node.js", "MongoDB", "Electron", "Tailwind CSS"],
    featured: true,
    caseStudy: {
      problem:
        "Organisers of large sessions wanted to run them on whichever meeting platform the venue or speaker used, and still manage and report on them from one place.",
      role: "Full stack: React UI components, the admin dashboard, Node.js APIs, platform integrations and the Electron desktop app.",
      layers: [
        {
          name: "Clients",
          nodes: [
            { label: "React web app", detail: "Tailwind CSS", kind: "client" },
            { label: "Electron desktop app", detail: "Hall / presenter machines", kind: "client" },
            { label: "Admin dashboard", detail: "Sessions and reports", kind: "client" },
          ],
        },
        {
          name: "Backend",
          nodes: [
            { label: "Node.js API", detail: "Sessions, users, reporting", kind: "service" },
            { label: "MongoDB", detail: "Sessions and attendance", kind: "data" },
          ],
        },
        {
          name: "Meeting platforms",
          nodes: [
            { label: "Zoom · Google Meet", kind: "external" },
            { label: "MS Teams · Webex · JioMeet", kind: "external" },
          ],
        },
      ],
      flows: [
        {
          title: "Running a session",
          steps: [
            {
              text: "An admin creates a session and picks the meeting platform.",
              path: ["Admin dashboard", "Node.js API"],
            },
            {
              text: "The API creates or links the meeting on that platform and stores it in MongoDB.",
              path: ["Node.js API", "Zoom · Google Meet", "Node.js API", "MongoDB"],
            },
            {
              text: "Attendees join from the web app or the Electron desktop app.",
              path: ["React web app"],
              also: ["Electron desktop app"],
            },
            {
              text: "Attendance and session data feed the admin reports.",
              path: ["MongoDB", "Node.js API", "Admin dashboard"],
            },
          ],
        },
      ],
      decisions: [
        {
          title: "One session model across all platforms",
          why: "The UI and reports work the same whether a session runs on Zoom or Webex, so adding a platform does not change the dashboard.",
        },
        {
          title: "A desktop app for hall machines",
          why: "Electron gives presenters in the hall a stable, dedicated window instead of a browser tab.",
        },
      ],
    },
  },
  {
    slug: "call-for-app",
    title: "Call For App – Application & Approval Platform",
    category: "Web · Workflow",
    role: "Frontend Developer",
    period: "Feb 2021 – May 2021",
    description:
      "System where organisations build their own application form templates and route each submission through multi-level approvals.",
    highlights: [
      "Built reusable dynamic form components driven by organisation-defined templates",
      "Built multi-level approval screens and the dashboard UI",
      "Added global error handling across the app",
    ],
    tags: ["React", "Tailwind CSS", "Node.js", "MongoDB"],
  },
  {
    slug: "chettinad-snacks-online",
    title: "Chettinad Snacks Online",
    category: "Mobile · E-commerce",
    role: "React Native Developer",
    period: "Oct 2020 – Dec 2020",
    description:
      "Android e-commerce app on the Shopify API for traditional Chettinad savouries, sweets, pickles and masala items.",
    highlights: [
      "Built the home, product listing and product detail screens",
      "Built the cart and checkout flow on the Shopify API",
      "Built the sign-in and registration flows",
    ],
    tags: ["React Native", "Shopify API", "Node.js"],
  },
  {
    slug: "incubator-management",
    title: "Incubator Management Platform",
    category: "Web · SaaS",
    role: "Frontend Developer",
    period: "Apr 2018 – Dec 2019",
    description:
      "Platform for incubator managers to run daily operations and track the performance of their startups.",
    highlights: [
      "Built the dashboards that track startup performance",
      "Built reusable data-table components",
      "Added global error handling and the sign-in and registration flows",
    ],
    tags: ["React", "Tailwind CSS", "Node.js", "MongoDB"],
  },
];

// ── Experience (used on /my-resume and the PDF) ───────────────
export const experience: Experience[] = [
  {
    company: "Kliotech",
    role: "Senior Full Stack Developer",
    // TODO(confirm): inferred from the Smart FDS dates on the old resume. Set the real start date.
    period: "Jan 2025 – Present",
    summary:
      "Built and maintained five production products for retail, delivery and dive-training clients: two React Native field apps, a React Native POS, a multi-tenant Node.js backend and an Angular SSR storefront.",
    highlights: [
      "Shipped Stripe Terminal (M2) card-present payments in two React Native apps (iOS/Android), with Stripe Connect, firmware handling and split-tender checkout across 8 payment types",
      "Designed a multi-tenant Node.js email campaign engine with per-store locks, stale-lock recovery and time-zone-aware batching, so transactional email is never blocked by large campaigns",
      "Resolved a production email outage (Gmail '454 Too many login attempts') by redesigning SMTP connection pooling, timeouts and throttling",
      "Integrated Twilio SMS with delivery-status webhooks, and built a resumable Klaviyo sync for contacts, suppressions and metrics with full reconciliation",
      "Led the Angular 9 → 17 upgrade of a multi-tenant SSR storefront. Cut SSR CPU load with a per-tenant LRU cache, TransferState and early bot 404s, and removed SSR crashes",
      "Built the delivery-route lifecycle for a React Native driver app with server-driven resume, and fixed map ANR freezes on long routes",
      "Fixed all penetration-test findings in a React Native app (root/jailbreak detection, secure wipe, snapshot protection) and set up Sentry with PII scrubbing; crash events per affected user fell from 4.2 to 2.7",
    ],
    stack: ["React Native", "TypeScript", "Node.js", "Express", "Angular", "Stripe Terminal", "MySQL", "GraphQL", "Twilio", "Klaviyo", "Sentry"],
  },
];

/** Earlier work listed on the resume under "Earlier Projects". */
export const earlierWork = projects.filter((p) => !p.company && p.period);

export const featuredProjects = projects.filter((p) => p.featured);
export const caseStudies = projects.filter((p) => p.caseStudy);
