/**
 * Single source of truth for Sahil Kanungo's SDE profile card.
 * Pure data module — zero DOM or browser API dependencies.
 */

export const PROFILE = Object.freeze({
  name: "Sahil Kanungo",
  monogram: "SK",
  passId: "PASS · SK-2026",
  siteUrl: "https://sahil0017.github.io/avefold-profile-card/",
  role: "Software Development Engineer",
  status: "SDE · Systems & Scale",
  bio: "Designing and shipping scalable backend services, clean web interfaces, and reliable distributed systems from architecture through production.",
  location: "Bengaluru, India",

  contact: Object.freeze({
    email: "kanungosahil123@gmail.com",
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
      id: "fullstack-development",
      index: "01",
      icon: "cloud",
      title: "Full-Stack Development",
      subtitle: "TypeScript, React & Production Web Apps",
      tags: ["TypeScript", "React / Next.js", "HTML / CSS"],
      detail:
        "Building accessible, responsive interfaces with clean state management, modular architecture, and fast load performance.",
    },
    {
      id: "backend-api-design",
      index: "02",
      icon: "automation",
      title: "Backend & API Design",
      subtitle: "Distributed Services, Databases & Scale",
      tags: ["Python / Node.js", "REST & gRPC", "PostgreSQL / Redis"],
      detail:
        "Designing resilient APIs, data models, and asynchronous pipelines built for low latency, fault tolerance, and clean maintainability.",
    },
    {
      id: "systems-reliability",
      index: "03",
      icon: "diagnostics",
      title: "Systems & Reliability",
      subtitle: "Testing, Observability & Performance Tuning",
      tags: ["Docker / Cloud", "CI/CD", "Profiling & Testing"],
      detail:
        "Hardening production services through automated testing, root-cause debugging, and measurable latency and memory optimizations.",
    },
  ]),
});
