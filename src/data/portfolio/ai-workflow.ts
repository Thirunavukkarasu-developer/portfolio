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
