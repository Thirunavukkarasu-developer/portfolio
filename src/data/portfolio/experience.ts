import type { Experience } from "./types";

export const experience: Experience[] = [
  {
    company: "Kliotech",
    role: "Senior Full Stack Developer",
    // TODO(confirm): inferred from the Smart FDS dates on the old resume. Set the real start date.
    period: "Jan 2025 – Dec 2026",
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
