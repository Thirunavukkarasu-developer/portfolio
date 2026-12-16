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
