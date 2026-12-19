/**
 * Single source of truth for Sahil Kanungo's gTech profile card.
 * Pure data module — zero DOM or browser API dependencies.
 */

export const PROFILE = Object.freeze({
  name: "Sahil Kanungo",
  monogram: "SK",
  role: "Technical Solutions Engineer · Tech",
  status: "Tech · Solutions & Scale",
  bio: "Engineering scalable technical solutions, automation pipelines, and high-reliability integrations at the intersection of systems and customer impact.",
  location: "Bengaluru, India",

  contact: Object.freeze({
    // Editable placeholder email — replace with your preferred contact address
    email: "sahil.kanungo@example.com",
    links: Object.freeze([
      {
        id: "github",
        label: "GitHub",
        href: "https://github.com/sahil0017",
        ariaLabel: "Visit Sahil Kanungo on GitHub (opens in new tab)",
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/sahilkanungo-dev/",
        ariaLabel: "Visit Sahil Kanungo on LinkedIn (opens in new tab)",
      },
    ]),
  }),

  skills: Object.freeze([
    {
      id: "systems-automation",
      index: "01",
      icon: "automation",
      title: "Systems & Automation",
      subtitle: "Workflow Tooling, Python & Operational Scale",
      tags: ["Python", "Apps Script", "Workflow Automation"],
      detail:
        "Designing resilient internal tooling and automated diagnostics that eliminate repetitive toil across global workflows.",
    },
    {
      id: "cloud-ads-architecture",
      index: "02",
      icon: "cloud",
      title: "Cloud & Ads Architecture",
      subtitle: "APIs, Data Pipelines & Platform Integrations",
      tags: ["GCP", "SQL / BigQuery", "REST & gRPC APIs"],
      detail:
        "Architecting and debugging high-throughput measurement, analytics, and cloud integrations for complex enterprise setups.",
    },
    {
      id: "technical-troubleshooting",
      index: "03",
      icon: "diagnostics",
      title: "Technical Troubleshooting",
      subtitle: "Root-Cause Analysis, Web Perf & Reliability",
      tags: ["JavaScript / TS", "DevTools", "Distributed Debugging"],
      detail:
        "Tracing elusive edge cases across frontend, network, and backend boundaries to turn ambiguous incidents into durable fixes.",
    },
  ]),
});
