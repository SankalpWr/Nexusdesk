export type Incident = {
  id: string;
  title: string;
  priority: string;
  status: string;
  team: string;
  confidence: number;
  created: string;
};
export const initialIncidents: Incident[] = [
  {
    id: "INC-1042",
    title: "VPN Authentication Failure",
    priority: "P1",
    status: "Investigating",
    team: "Network Operations",
    confidence: 91,
    created: "12 min ago",
  },
  {
    id: "INC-1040",
    title: "Production API Latency",
    priority: "P2",
    status: "In progress",
    team: "Platform Engineering",
    confidence: 87,
    created: "38 min ago",
  },
  {
    id: "INC-1041",
    title: "Microsoft Outlook Sync Issue",
    priority: "P3",
    status: "Open",
    team: "Service Desk",
    confidence: 94,
    created: "1 hour ago",
  },
  {
    id: "INC-1039",
    title: "Unable to access Salesforce",
    priority: "P3",
    status: "In progress",
    team: "Identity & Access",
    confidence: 89,
    created: "2 hours ago",
  },
  {
    id: "INC-1038",
    title: "Printer offline — Floor 3",
    priority: "P4",
    status: "Open",
    team: "Service Desk",
    confidence: 96,
    created: "3 hours ago",
  },
  {
    id: "INC-1037",
    title: "Database connection pool exhausted",
    priority: "P2",
    status: "Investigating",
    team: "Platform Engineering",
    confidence: 82,
    created: "4 hours ago",
  },
  {
    id: "INC-1036",
    title: "Employee laptop running slowly",
    priority: "P4",
    status: "Resolved",
    team: "Hardware Support",
    confidence: 98,
    created: "5 hours ago",
  },
];
const ticketTopics = [
  ["Password reset request", "Identity & Access"],
  ["Wi-Fi disconnects in conference room", "Network Operations"],
  ["Shared drive access denied", "Identity & Access"],
  ["Monitor not detected", "Hardware Support"],
  ["Teams calls dropping", "Service Desk"],
  ["Payroll portal timeout", "Platform Engineering"],
  ["MFA prompt not received", "Identity & Access"],
  ["Software license request", "Service Desk"],
  ["Email attachment blocked", "Security Operations"],
  ["CRM dashboard loading slowly", "Platform Engineering"],
  ["Keyboard replacement", "Hardware Support"],
  ["Suspicious login alert", "Security Operations"],
  ["Backup job failed", "Platform Engineering"],
  ["Phone extension not working", "Network Operations"],
  ["New hire account setup", "Service Desk"],
];
const ticketStatuses = ["Open", "In progress", "Investigating", "Resolved", "Open", "In progress"];
const ticketPriorities = ["P4", "P3", "P3", "P2", "P4", "P3", "P1", "P4"];
const generatedIncidents: Incident[] = Array.from({ length: 108 }, (_, i) => {
  const [topic, team] = ticketTopics[i % ticketTopics.length] as [string, string];
  const hours = 6 + i;
  return {
    id: `INC-${1035 - i}`,
    title: `${topic}${i >= ticketTopics.length ? ` — ${["HQ", "London", "Austin", "Remote", "Floor 2", "Singapore", "Berlin"][i % 7]}` : ""}`,
    priority: ticketPriorities[i % ticketPriorities.length]!,
    status: ticketStatuses[i % ticketStatuses.length]!,
    team,
    confidence: 78 + ((i * 7) % 21),
    created: hours < 24 ? `${hours} hours ago` : `${Math.floor(hours / 24)} days ago`,
  };
});
initialIncidents.push(...generatedIncidents);
export const agentNames = [
  "Supervisor",
  "Incident",
  "Service Request",
  "Change Management",
  "Asset",
  "Knowledge",
  "Workflow",
  "Memory",
  "Verification",
  "Governance",
];
export const descriptions = [
  "Coordinates specialized agents and creates execution plans.",
  "Investigates incidents and recommends evidence-based resolutions.",
  "Classifies requests and coordinates fulfillment.",
  "Evaluates deployment risk and schedules approved changes.",
  "Tracks infrastructure and links affected devices.",
  "Retrieves runbooks and historical solutions.",
  "Creates and refines operational workflows.",
  "Maintains verified organizational context.",
  "Checks outcomes against explicit success criteria.",
  "Enforces organization policies and approval requirements.",
];
export type Risk = "Low" | "Medium" | "High" | "Critical";
export function requiresApproval(risk: Risk, level: number) {
  return risk === "High" || risk === "Critical" || level === 1 || (risk === "Medium" && level < 3);
}
export function proposedPlan(request: string) {
  const vpn = /vpn|outage|gateway/i.test(request);
  return {
    title: vpn
      ? "Restart VPN Authentication Gateway"
      : /workflow|onboard/i.test(request)
        ? "Create employee onboarding workflow"
        : "Review and implement requested operation",
    risk: (vpn || /delete|permission|deploy|security|production|bulk/i.test(request)
      ? "High"
      : "Medium") as Risk,
    steps: vpn
      ? [
          "Retrieve related incidents and authentication logs",
          "Compare 14 historical incidents and the VPN recovery runbook",
          "Restart the authentication gateway after approval",
          "Verify authentication health and monitor for regressions",
          "Record the verified outcome in organizational memory",
        ]
      : [
          "Review request and retrieve organizational policies",
          "Create manager approval step",
          "Create IT provisioning task and assign hardware team",
          "Provision accounts and notify the employee",
          "Verify completion and store the outcome",
        ],
    evidence: vpn
      ? "14 similar incidents · 12 successful resolutions"
      : "Organization policy · 3 related procedures",
    impact: vpn
      ? "Approximately 1 minute of authentication downtime."
      : "A new draft operational workflow. No production systems changed.",
    rollback: vpn
      ? "Restore the previous gateway configuration and escalate to Network Operations."
      : "Archive the draft and restore the previous workflow version.",
    confidence: vpn ? 91 : 88,
  };
}
export const memoryRows = [
  [
    "VPN gateway recovery procedure",
    "Episodic",
    "INC-1298 · Incident Agent",
    "98%",
    "Resetting the authentication gateway resolved the timeout pattern.",
  ],
  [
    "Production change approval policy",
    "Knowledge",
    "Security policy · Governance Agent",
    "100%",
    "Production deployments require IT manager approval and a tested rollback plan.",
  ],
  [
    "Avoid gateway restart during payroll",
    "Feedback",
    "Sarah Chen · Administrator",
    "96%",
    "Rejected remediation caused downtime during payroll processing.",
  ],
  [
    "Current VPN investigation context",
    "Working",
    "Conversation · Supervisor Agent",
    "91%",
    "14 similar incidents retrieved; 12 share the same successful remediation.",
  ],
];
export const knowledgeRows = [
  ["VPN authentication troubleshooting", "Troubleshooting", "8 min read", "Updated today"],
  ["Employee onboarding checklist", "Procedures", "5 min read", "Updated yesterday"],
  ["Production deployment runbook", "Runbooks", "12 min read", "Updated Nov 8"],
  ["Password and access policy", "Policies", "4 min read", "Updated Nov 6"],
  ["Microsoft Outlook sync recovery", "Known Errors", "6 min read", "Updated Nov 4"],
  ["Laptop provisioning guide", "How-To", "7 min read", "Updated Nov 2"],
];
export const meta = (title: string) => ({
  meta: [
    { title: `${title} · NexusDesk` },
    {
      name: "description",
      content: `${title} in NexusDesk — transparent, approval-driven IT service operations.`,
    },
    { property: "og:title", content: `${title} · NexusDesk` },
    {
      property: "og:description",
      content: "AI-native IT service management with human oversight and verified outcomes.",
    },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
