/* ============================================================
 * SITE CONTENT — edit text here, no code changes needed.
 * Strings may contain simple HTML like <b>…</b> or
 * <span class="hl">…</span> for highlights.
 * ============================================================ */
window.CONTENT = {

  meta: {
    pageTitle: "P K Aravindkrishnan · Flight Test 01"
  },

  hud: {
    titleLine1: "Aravind · FLIGHT MANUAL",
    titleLine2: "portfolio — rev 1.0",
    skipButton: "skip flights — show all",
    goToBaseButton: "↑ go to base"
  },

  howto: "drag the plane back & release to launch ↓",

  hero: {
    figLabel: "LAUNCH SITE",
    name: "P K Aravindkrishnan",
    role: "( Aravind )",
    subtitle: "Senior Engineer - Team Lead",
    dimLabel: "Data, Dev, Cloud",
    padLabel: "LAUNCH POINT 01"
  },

  about: {
    figLabel: "PILOT PROFILE",
    heading: "About the pilot",
    paragraphs: [
      "Systems engineer specializing in <b>multi-tenant data platforms</b> and <b>backend systems.</b>",
      "Experience building and optimizing production <b>data pipelines</b>, designing application-layer systems for analytics-driven products in <b>early-stage startup</b> environments.",
      "From re-architecting Databricks pipelines to leading teams and shipping MVPs — built for speed and scale."
    ],
    quote: "\"the wind is rising — keep building.\"",
    specs: [
      { label: "CALLSIGN", value: "Airmonger" },
      { label: "BASE", value: "Trivandrum, India" },
      { label: "CLASS", value: "Senior Engineer - Team Lead" },
      { label: "SKILLS", value: "Data Architecture, System Design, Schema Design, Debugging" },
      { label: "STATUS", value: "<span style=\"color:#4d8a5f\">Open to roles ●</span>" }
    ]
  },

  work: {
    figLabel: "FLIGHT LOG — WORK",
    entries: [
      {
        figLabel: "ENTRY A",
        role: "Team Lead, Data Platform",
        org: "Carestack - Osdental · 04/2025 – Present",
        description: "Early engineer on a 3-member team building a multi-tenant dental analytics platform. Re-architected Databricks/Delta Lake pipelines — <span class=\"hl\">runtime 1.5h → 10m</span>, <span class=\"hl\">compute cut ~85% (22 DBU → 3 DBU)</span>. Also designing an enterprise-grade budgeting module with FastAPI."
      },
      {
        figLabel: "ENTRY B",
        role: "Tech Lead",
        org: "Bezt Labs (Above.com) · 11/2024 – 04/2025",
        description: "Led 5 engineers to pivot and rebuild MVP in <span class=\"hl\">3 months</span>, reaching <span class=\"hl\">10K+ users</span>. Migrated infrastructure AWS → GCP with Terraform, <span class=\"hl\">cutting cloud costs ~40%</span>."
      },
      {
        figLabel: "ENTRY C",
        role: "Associate Cloud Engineer",
        org: "SADA · 07/2023 – 10/2024",
        description: "Migrated enterprise clients from AWS/Azure to GCP. Built CI/CD pipelines and Terraform modules for infrastructure automation. Awarded <span class=\"hl\">\"Tech Guru\"</span> for technical problem solving."
      }
    ]
  },

  skills: {
    figLabel: "TOOL BENCH",
    groups: [
      { title: "// Data", items: ["Databricks", "Apache Spark", "Delta Lake", "SQL"] },
      { title: "// Databases", items: ["PostgreSQL", "MySQL", "SQL Server"] },
      { title: "// Backend", items: ["FastAPI", "Spring Boot", "NestJS", "Python / TypeScript"] },
      { title: "// Cloud", items: ["GCP", "Azure", "Terraform", "CI / CD"] }
    ]
  },

  contact: {
    figLabel: "FINAL APPROACH — TARGET RANGE",
    heading: "Let's build something good.",
    subheading: "Love to see what you are building",
    linkLabel: "linkedin.com/in/pkaravind →",
    linkUrl: "https://www.linkedin.com/in/pkaravind/",
    padLabel: "LAUNCH POINT 02"
  },

  footer: "© 2026 ARAVIND P · DRAWN, FOLDED & FLOWN BY HAND",

  /* in-game messages */
  messages: {
    continuePrompt: "drag & release to fly on ✈",
    weakThrow: "pull back further!",
    pauseNotes: ["nice throw!", "smooth!", "beautiful glide", "right on course"],
    landed: "tap the plane to taxi back ✈",
    taxiDone: "aim for the targets →",
    allTargetsDown: "all targets down ✓"
  }
};
