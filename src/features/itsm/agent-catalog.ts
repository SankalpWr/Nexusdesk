import type { Risk } from "./data";

export type Autonomy = "Suggest only" | "Approval required" | "Autonomous (low risk)";
export type AgentProfile = {
  id: string;
  name: string;
  category: "Orchestration" | "Operations" | "Fulfillment" | "Intelligence" | "Control";
  description: string;
  skills: string[];
  tools: { name: string; access: "Read" | "Write" | "Execute" }[];
  guardrails: string[];
  triggers: string[];
  model: string;
  autonomy: Autonomy;
  tasks: number;
  success: number;
  avgHandle: string;
  deflection: number;
  savedHours: number;
  trend: number[];
  handoffs: string[];
};

const t = (base: number) =>
  Array.from({ length: 12 }, (_, i) => base + ((i * 7 + base) % 9) - 4 + i);

export const agentCatalog: AgentProfile[] = [
  {
    id: "supervisor",
    name: "Supervisor",
    category: "Orchestration",
    description:
      "Decomposes requests, routes work to specialists, and assembles one governed plan.",
    skills: ["Intent detection", "Task decomposition", "Multi-agent routing", "Plan synthesis"],
    tools: [
      { name: "Agent router", access: "Execute" },
      { name: "Plan composer", access: "Write" },
      { name: "Context retrieval", access: "Read" },
    ],
    guardrails: [
      "Never executes infrastructure actions directly",
      "Every plan shows risk, impact and rollback",
    ],
    triggers: ["Command Center request", "Escalated ticket", "Scheduled review"],
    model: "Claude Sonnet",
    autonomy: "Autonomous (low risk)",
    tasks: 1248,
    success: 99.2,
    avgHandle: "4s",
    deflection: 0,
    savedHours: 312,
    trend: t(60),
    handoffs: ["incident", "request", "change", "knowledge"],
  },
  {
    id: "incident",
    name: "Incident",
    category: "Operations",
    description:
      "Triages, correlates and resolves incidents with root-cause analysis and similar-incident evidence.",
    skills: [
      "Auto-triage & priority",
      "Event correlation",
      "Root-cause analysis",
      "Major incident comms",
      "SLA breach prediction",
    ],
    tools: [
      { name: "Incident table", access: "Write" },
      { name: "Log search", access: "Read" },
      { name: "Runbook executor", access: "Execute" },
      { name: "Status page", access: "Write" },
    ],
    guardrails: ["P1 actions require on-call approval", "Restarts need a tested rollback"],
    triggers: ["New incident", "Monitoring alert", "SLA at 75%"],
    model: "Claude Sonnet",
    autonomy: "Approval required",
    tasks: 846,
    success: 96.8,
    avgHandle: "2m 10s",
    deflection: 41,
    savedHours: 418,
    trend: t(45),
    handoffs: ["asset", "knowledge", "change", "verification"],
  },
  {
    id: "request",
    name: "Service Request",
    category: "Fulfillment",
    description:
      "Classifies catalog requests, collects missing details, and fulfills standard items end to end.",
    skills: [
      "Catalog matching",
      "Conversational intake",
      "Entitlement checks",
      "Access provisioning",
    ],
    tools: [
      { name: "Service catalog", access: "Read" },
      { name: "Request items", access: "Write" },
      { name: "Identity provider", access: "Execute" },
    ],
    guardrails: ["Privileged access needs manager approval", "Licenses checked against budget"],
    triggers: ["Portal request", "Email or chat", "New hire event"],
    model: "Claude Sonnet",
    autonomy: "Autonomous (low risk)",
    tasks: 392,
    success: 98.1,
    avgHandle: "38s",
    deflection: 63,
    savedHours: 205,
    trend: t(30),
    handoffs: ["workflow", "asset", "governance"],
  },
  {
    id: "change",
    name: "Change Management",
    category: "Operations",
    description:
      "Scores change risk, detects collisions, drafts implementation and back-out plans for the CAB.",
    skills: ["Risk scoring", "Collision detection", "CAB summaries", "Freeze-window checks"],
    tools: [
      { name: "Change calendar", access: "Read" },
      { name: "Change records", access: "Write" },
      { name: "CMDB impact graph", access: "Read" },
    ],
    guardrails: [
      "Normal and emergency changes always need CAB approval",
      "No deploys in freeze windows",
    ],
    triggers: ["Change submitted", "Deployment pipeline", "Failed change"],
    model: "Claude Sonnet",
    autonomy: "Approval required",
    tasks: 128,
    success: 97.4,
    avgHandle: "1m 45s",
    deflection: 12,
    savedHours: 96,
    trend: t(18),
    handoffs: ["asset", "governance", "verification"],
  },
  {
    id: "asset",
    name: "Asset",
    category: "Intelligence",
    description:
      "Maintains the configuration database, discovers drift, and maps service dependencies.",
    skills: [
      "Discovery reconciliation",
      "Dependency mapping",
      "License optimization",
      "Lifecycle alerts",
    ],
    tools: [
      { name: "CMDB", access: "Write" },
      { name: "Discovery scans", access: "Read" },
      { name: "Software inventory", access: "Read" },
    ],
    guardrails: ["Retirement of assets requires owner approval"],
    triggers: ["Discovery run", "Warranty expiry", "Incident linked"],
    model: "Claude Haiku",
    autonomy: "Autonomous (low risk)",
    tasks: 236,
    success: 99.1,
    avgHandle: "12s",
    deflection: 0,
    savedHours: 74,
    trend: t(22),
    handoffs: ["change", "memory"],
  },
  {
    id: "knowledge",
    name: "Knowledge",
    category: "Intelligence",
    description: "Finds answers, drafts articles from resolved tickets, and flags stale content.",
    skills: ["Semantic search", "Article generation", "Gap detection", "Freshness review"],
    tools: [
      { name: "Knowledge base", access: "Write" },
      { name: "Resolved tickets", access: "Read" },
    ],
    guardrails: ["Published articles need reviewer approval", "Cites sources for every answer"],
    triggers: ["Search query", "Ticket resolved", "Article older than 180 days"],
    model: "Claude Haiku",
    autonomy: "Autonomous (low risk)",
    tasks: 2840,
    success: 99.5,
    avgHandle: "2s",
    deflection: 58,
    savedHours: 640,
    trend: t(80),
    handoffs: ["memory"],
  },
  {
    id: "workflow",
    name: "Workflow",
    category: "Fulfillment",
    description: "Builds and optimizes multi-step flows from plain-language descriptions.",
    skills: ["Flow generation", "Bottleneck analysis", "Approval routing", "Version control"],
    tools: [
      { name: "Flow designer", access: "Write" },
      { name: "Process mining", access: "Read" },
    ],
    guardrails: ["Flows publish only after owner approval"],
    triggers: ["Workflow request", "Repeated manual task detected"],
    model: "Claude Sonnet",
    autonomy: "Approval required",
    tasks: 94,
    success: 96.2,
    avgHandle: "1m 20s",
    deflection: 0,
    savedHours: 120,
    trend: t(10),
    handoffs: ["governance", "verification"],
  },
  {
    id: "memory",
    name: "Memory",
    category: "Intelligence",
    description: "Keeps verified organizational context, preferences and outcomes for every agent.",
    skills: ["Fact verification", "Expiry management", "Conflict resolution"],
    tools: [{ name: "Memory store", access: "Write" }],
    guardrails: ["Only verified facts are stored", "Personal data is never memorized"],
    triggers: ["Verified outcome", "Policy update"],
    model: "Claude Haiku",
    autonomy: "Autonomous (low risk)",
    tasks: 1672,
    success: 98.9,
    avgHandle: "1s",
    deflection: 0,
    savedHours: 52,
    trend: t(50),
    handoffs: [],
  },
  {
    id: "verification",
    name: "Verification",
    category: "Control",
    description:
      "Checks every executed step against success criteria and triggers rollback on failure.",
    skills: ["Health checks", "Regression monitoring", "Rollback triggering"],
    tools: [
      { name: "Monitoring", access: "Read" },
      { name: "Synthetic tests", access: "Execute" },
    ],
    guardrails: ["A change is never reported live without passing checks"],
    triggers: ["Step executed", "Change completed"],
    model: "Claude Haiku",
    autonomy: "Autonomous (low risk)",
    tasks: 1046,
    success: 99.6,
    avgHandle: "18s",
    deflection: 0,
    savedHours: 88,
    trend: t(40),
    handoffs: ["memory"],
  },
  {
    id: "governance",
    name: "Governance",
    category: "Control",
    description:
      "Enforces policy, separation of duties and approval requirements across all agents.",
    skills: ["Policy evaluation", "Separation of duties", "Audit evidence", "PII detection"],
    tools: [
      { name: "Policy engine", access: "Read" },
      { name: "Audit log", access: "Write" },
    ],
    guardrails: ["Cannot be paused by agents", "Blocks any destructive action without a human"],
    triggers: ["Every plan", "Permission change"],
    model: "Claude Sonnet",
    autonomy: "Approval required",
    tasks: 892,
    success: 100,
    avgHandle: "1s",
    deflection: 0,
    savedHours: 60,
    trend: t(35),
    handoffs: [],
  },
];

export const playbooks = [
  {
    name: "Major incident response",
    agents: ["supervisor", "incident", "asset", "change", "verification"],
    runs: 42,
    success: 97,
  },
  {
    name: "Employee onboarding",
    agents: ["request", "workflow", "asset", "governance"],
    runs: 186,
    success: 99,
  },
  {
    name: "Access request",
    agents: ["request", "governance", "verification"],
    runs: 512,
    success: 99,
  },
  {
    name: "Knowledge from resolved tickets",
    agents: ["knowledge", "memory"],
    runs: 940,
    success: 100,
  },
];

/** Picks which agents handle a request, in order. */
export function routeTask(text: string): string[] {
  const s = text.toLowerCase();
  const out = ["supervisor"];
  if (/down|outage|error|slow|fail|broken|vpn/.test(s)) out.push("incident", "asset");
  if (/access|laptop|license|software|onboard|new hire/.test(s)) out.push("request");
  if (/deploy|patch|upgrade|change|release/.test(s)) out.push("change");
  if (/how|article|guide|knowledge/.test(s)) out.push("knowledge");
  if (/workflow|automate|flow|onboard/.test(s)) out.push("workflow");
  if (out.length === 1) out.push("knowledge");
  out.push("governance", "verification");
  return [...new Set(out)];
}

export function riskOf(text: string): Risk {
  const s = text.toLowerCase();
  if (/delete|drop|wipe|production|firewall|admin|bulk/.test(s)) return "Critical";
  if (/deploy|restart|permission|patch|vpn|outage/.test(s)) return "High";
  if (/access|license|install|change/.test(s)) return "Medium";
  return "Low";
}

/** Whether an agent may act alone given its autonomy setting and the task risk. */
export function agentCanActAlone(autonomy: Autonomy, risk: Risk) {
  if (autonomy === "Suggest only" || autonomy === "Approval required") return false;
  return risk === "Low";
}
