export interface Project {
  slug: string;
  title: string;
  company?: string;
  category: string;
  description: string;
  highlights?: string[];
  image?: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
}

export interface Experience {
  company: string;
  role: string;
  period?: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export const projects: Project[] = [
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
  },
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
  },
  {
    slug: "angular-ssr-storefront",
    title: "Multi-tenant E-commerce Storefront",
    company: "Kliotech",
    category: "Web · Angular SSR",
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
  },
  {
    slug: "ving",
    title: "Ving",
    category: "Web · Video",
    description:
      "Online video conference web app solution integrating Google Meet, Zoom, MS Teams, and Webex for seamless virtual meetings.",
    image:
      "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    tags: ["React", "Node.js", "MongoDB", "WebRTC"],
  },
  {
    slug: "chettinad-snacks-online",
    title: "Chettinad Snacks Online",
    category: "Web · E-commerce",
    description:
      "E-commerce platform connecting kitchens in Chettinad region to deliver traditional savouries, sweets, pickles, and masala items.",
    image:
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    tags: ["React", "Node.js", "MongoDB", "Stripe"],
  },
  {
    slug: "task-management-dashboard",
    title: "Task Management Dashboard",
    category: "Web · Productivity",
    description:
      "A modern task management application with real-time updates, team collaboration, and progress tracking.",
    image:
      "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    tags: ["React", "TypeScript", "PostgreSQL", "Socket.io"],
  },
  {
    slug: "mobile-fitness-app",
    title: "Mobile Fitness App",
    category: "Mobile · Health",
    description:
      "Cross-platform fitness tracking app with workout plans, progress analytics, and social features.",
    image:
      "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    tags: ["React Native", "Node.js", "MongoDB"],
  },
];

export const experience: Experience[] = [
  {
    company: "Kliotech",
    role: "Senior Full Stack Developer",
    summary:
      "Built and maintained five production products for retail, delivery and dive-training clients: two React Native field apps, a React Native POS, a multi-tenant Node.js backend and an Angular SSR storefront.",
    highlights: [
      "Shipped Stripe Terminal (M2) card-present payments in two React Native apps, with Stripe Connect, firmware handling and split-tender checkout",
      "Built delivery-route management for drivers: maps, inspections, odometer and timers, and proof of delivery",
      "Built the email campaign engine plus the Twilio SMS and Klaviyo sync in a multi-tenant Node.js backend, and resolved a production mail outage",
      "Upgraded a multi-tenant Angular storefront from 9 to 17 and stabilised and sped up SSR",
      "Fixed penetration-test findings and set up Sentry observability for a dive-certification app, cutting crash noise between releases",
    ],
    stack: [
      "React Native",
      "TypeScript",
      "Node.js",
      "Angular",
      "Stripe Terminal",
      "MySQL",
      "GraphQL",
      "Sentry",
    ],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
