import { useState, Fragment } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  Plus,
  ArrowUpRight,
  ArrowRight,
  TriangleAlert,
  ShieldCheck,
  Bot,
  Workflow,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Monitor,
  Activity,
  ChevronDown,
  Download,
  Filter,
  Users,
  GitPullRequest,
  Mail,
  Check,
  MoreHorizontal,
  FileText,
  Network,
  Play,
  Settings,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useITSM } from "./store";
import {
  agentNames,
  descriptions,
  memoryRows,
  knowledgeRows,
  proposedPlan,
  type Incident,
} from "./data";
import { Metrics } from "./command-center";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
export function Pill({ value }: { value: string }) {
  return <span className={`pill ${value === "High" ? "high" : value}`}>{value}</span>;
}
export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">Acme Corporation · Demo workspace</div>
        <h1>{title}</h1>
        <p className="subheading">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
export function Incidents() {
  const { incidents, setIncidents, log } = useITSM();
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("All priorities");
  const [status, setStatus] = useState("All statuses");
  const [selected, setSelected] = useState<Incident | null>(null);
  const [create, setCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [newPriority, setNewPriority] = useState("P3");
  const rows = incidents.filter(
    (i) =>
      (i.title + " " + i.id + " " + i.team).toLowerCase().includes(query.toLowerCase()) &&
      (priority === "All priorities" || i.priority === priority) &&
      (status === "All statuses" || i.status === status),
  );
  return (
    <main className="page-body">
      <Heading
        title="Incidents"
        subtitle="Resolve service disruptions with evidence, context, and the right team."
        action={
          <Button size="sm" onClick={() => setCreate(true)}>
            <Plus />
            New incident
          </Button>
        }
      />
      <div className="metrics-strip">
        {[
          ["Open incidents", "24"],
          ["Critical incidents", "3"],
          ["AI-assisted", "87%"],
          ["Within SLA", "96.4%"],
        ].map(([l, v]) => (
          <div className="metric" key={l}>
            <div className="metric-top">{l}</div>
            <div className="metric-number">{v}</div>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-input">
          <Search size={14} />
          <input
            placeholder="Search incidents..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select
            className="filter-select"
            aria-label="Priority filter"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {["All priorities", "P1", "P2", "P3", "P4"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select
            className="filter-select"
            aria-label="Status filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {["All statuses", "Open", "Investigating", "In progress", "Resolved"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {[
                "Incident",
                "Title",
                "Priority",
                "Status",
                "Assigned team",
                "AI confidence",
                "Created",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr
                key={i.id}
                tabIndex={0}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => e.key === "Enter" && setSelected(i)}
              >
                <td className="reference">{i.id}</td>
                <td>
                  <strong>{i.title}</strong>
                </td>
                <td>
                  <Pill value={i.priority} />
                </td>
                <td>
                  <Pill value={i.status} />
                </td>
                <td>{i.team}</td>
                <td>
                  <span className="confidence">
                    <Bot size={12} />
                    {i.confidence}%
                  </span>
                </td>
                <td className="text-muted-foreground">{i.created}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-center text-muted-foreground text-xs">
            No incidents match these filters.
          </p>
        )}
      </div>
      <div className="table-footer">
        <span>{rows.length} incidents</span>
        <span>Demonstration records · Changes apply to this session</span>
      </div>
      <Dialog open={create} onOpenChange={setCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New incident</DialogTitle>
            <DialogDescription>
              Create a demonstration incident in this workspace.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              const id =
                "INC-" + (1 + Math.max(...incidents.map((x) => Number(x.id.slice(4)) || 0)));
              setIncidents((a) => [
                {
                  id,
                  title,
                  priority: newPriority,
                  status: "Open",
                  team: "Service Desk",
                  confidence: 0,
                  created: "Just now",
                },
                ...a,
              ]);
              log("IT Agent created " + id + ": " + title);
              setCreate(false);
              setTitle("");
              toast.success("Incident created in demo workspace.");
            }}
          >
            <label className="text-xs block">
              Incident title
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full border rounded-md p-2 bg-background"
              />
            </label>
            <label className="text-xs block">
              Priority
              <select
                className="filter-select block mt-2 w-full"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                {["P1", "P2", "P3", "P4"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <Button type="submit">Create incident</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
            <DialogDescription>
              {selected?.id} · {selected?.team}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <>
              <div className="flex gap-2">
                <Pill value={selected.priority} />
                <Pill value={selected.status} />
                <Pill value={`${selected.confidence}% confidence`} />
              </div>
              <p className="detail-description">
                Users are experiencing intermittent service disruption. The service desk has
                collected initial diagnostics and routed this incident to {selected.team}.
              </p>
              <div className="approval-detail-grid">
                <div>
                  <dt>Reporter</dt>
                  <dd>Jordan Lee · Operations</dd>
                </div>
                <div>
                  <dt>Affected service</dt>
                  <dd>{selected.id === "INC-1042" ? "Corporate VPN" : "Corporate IT services"}</dd>
                </div>
              </div>
              <div className="insight">
                <strong>AI investigation summary</strong>
                <p>
                  {selected.id === "INC-1042"
                    ? "Authentication timeouts match 14 previous incidents. A gateway restart resolved 12 of them. Human approval is required before remediation."
                    : "Review recent service changes and compare this issue against related knowledge articles before remediation."}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" asChild>
                  <Link to="/" onClick={() => setSelected(null)}>
                    Ask AI
                    <ArrowUpRight />
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIncidents((a) =>
                      a.map((i) =>
                        i.id === selected.id
                          ? { ...i, status: "In progress", team: "Escalation Team" }
                          : i,
                      ),
                    );
                    setSelected({ ...selected, status: "In progress", team: "Escalation Team" });
                    log("Escalated " + selected.id);
                    toast.success("Incident escalated.");
                  }}
                >
                  Escalate
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/changes" onClick={() => setSelected(null)}>
                    Create change
                  </Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function Approvals() {
  const { approvals, setApprovals, log } = useITSM();
  const [tab, setTab] = useState("Pending");
  const [clarify, setClarify] = useState<string | null>(null);
  const [modifying, setModifying] = useState<string | null>(null);
  const [edit, setEdit] = useState("");
  function decide(id: string, status: string) {
    setApprovals((a) => a.map((x) => (x.id === id ? { ...x, status } : x)));
    log(`Administrator ${status.toLowerCase()} approval ${id} (simulation)`);
    toast.success(`Plan ${status.toLowerCase()} in demo workspace. No live action taken.`);
  }
  return (
    <main className="page-body">
      <Heading
        title="Approval Center"
        subtitle="Review the plan, understand the impact, and decide what happens next."
        action={
          <span className="live-label">
            <ShieldCheck size={13} />
            Human oversight enabled
          </span>
        }
      />
      <div className="tabs-line">
        {["Pending", "Approved", "Rejected", "All"].map((t) => (
          <Button
            key={t}
            variant="ghost"
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t}
            <span className="pill ml-1">
              {approvals.filter((a) => t === "All" || a.status === t).length}
            </span>
          </Button>
        ))}
      </div>
      {approvals
        .filter((a) => tab === "All" || a.status === tab)
        .map((a) => (
          <article className="approval-card" key={a.id}>
            <div className="approval-card-top">
              <div className="flex items-center gap-3">
                <div className="agent-icon">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <h3>{a.title}</h3>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {a.id} · Requested by {a.requestedBy} · 12 min ago
                  </p>
                </div>
              </div>
              <Pill value={a.risk} />
            </div>
            <dl className="approval-detail-grid">
              <div>
                <dt>Reasoning summary</dt>
                <dd>
                  {a.title.includes("Gateway")
                    ? "82% similarity with 14 previously resolved VPN incidents. Restarting the gateway resolved the authentication timeout in 12 cases."
                    : "The proposed change matches organization procedures and has been reviewed by the Governance Agent."}
                </dd>
              </div>
              <div>
                <dt>Expected impact</dt>
                <dd>
                  {a.title.includes("Gateway")
                    ? "Approximately 1 minute of authentication downtime."
                    : "New configuration or provisioning tasks, pending verification."}
                </dd>
              </div>
              <div>
                <dt>Affected systems</dt>
                <dd>
                  {a.title.includes("Gateway")
                    ? "VPN Authentication Gateway · Corporate network"
                    : "IT operations · Provisioning services"}
                </dd>
              </div>
              <div>
                <dt>Rollback plan</dt>
                <dd>
                  Restore the previous configuration, verify service health, and escalate if needed.
                </dd>
              </div>
            </dl>
            <details className="text-xs mb-5">
              <summary className="cursor-pointer text-primary">
                View generated execution plan
              </summary>
              <ol className="mt-3 space-y-2 list-decimal pl-4">
                {proposedPlan(a.title).steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </details>
            {a.status === "Pending" ? (
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" onClick={() => decide(a.id, "Approved")}>
                  <Check size={12} />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setModifying(a.id);
                    setEdit(a.title);
                  }}
                >
                  Approve with changes
                </Button>
                <Button size="sm" variant="ghost" onClick={() => decide(a.id, "Rejected")}>
                  Reject
                </Button>
                <Button size="sm" variant="link" onClick={() => setClarify(a.title)}>
                  Ask AI for clarification
                  <ArrowUpRight />
                </Button>
              </div>
            ) : (
              <Pill value={a.status} />
            )}
          </article>
        ))}
      {!approvals.some((a) => tab === "All" || a.status === tab) && (
        <div className="py-20 text-center">
          <ShieldCheck className="mx-auto mb-3 text-primary" />
          <p className="text-sm text-muted-foreground">No {tab.toLowerCase()} approvals.</p>
        </div>
      )}
      <Dialog open={!!clarify} onOpenChange={(v) => !v && setClarify(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Why approval is required</DialogTitle>
          </DialogHeader>
          <p className="text-sm leading-7 text-muted-foreground">
            {clarify} affects service availability or organization resources. Governance requires
            human review of the evidence, impact, and rollback before proceeding. This demonstration
            does not access live systems.
          </p>
        </DialogContent>
      </Dialog>
      <Dialog open={!!modifying} onOpenChange={(v) => !v && setModifying(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve with changes</DialogTitle>
          </DialogHeader>
          <label className="text-xs">
            Updated action
            <input
              value={edit}
              onChange={(e) => setEdit(e.target.value)}
              className="border rounded-md p-3 w-full mt-2 bg-background"
            />
          </label>
          <Button
            onClick={() => {
              setApprovals((a) =>
                a.map((x) => (x.id === modifying ? { ...x, title: edit, status: "Approved" } : x)),
              );
              log("Administrator approved revised plan: " + edit);
              setModifying(null);
              toast.success("Revised plan approved (simulation).");
            }}
            disabled={!edit.trim()}
          >
            Approve revised plan
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function Agents() {
  const [paused, setPaused] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <main className="page-body">
      <Heading
        title="Agents"
        subtitle="A specialized team, orchestrated around your organization."
        action={
          <span className="live-label">
            <span className="status-dot" />
            {10 - paused.length} agents active
          </span>
        }
      />
      <div className="cards-grid">
        {agentNames.map((name, i) => (
          <article className="item-card" key={name}>
            <div className="flex justify-between items-center">
              <div className="agent-icon">
                <Bot size={18} />
              </div>
              <Pill value={paused.includes(name) ? "Paused" : "Active"} />
            </div>
            <h3>{name} Agent</h3>
            <p>{descriptions[i]}</p>
            <div className="card-stat">
              <div>
                Tasks completed
                <strong>
                  {[1248, 846, 392, 128, 236, 2840, 94, 1672, 1046, 892][i]?.toLocaleString()}
                </strong>
              </div>
              <div>
                Success rate
                <strong className="text-success">
                  {[99.2, 96.8, 98.1, 97.4, 99.1, 99.5, 96.2, 98.9, 99.6, 100][i]}%
                </strong>
              </div>
            </div>
            <Button variant="link" className="action-link mt-3" onClick={() => setSelected(i)}>
              View agent
              <ArrowUpRight size={12} />
            </Button>
          </article>
        ))}
      </div>
      <Dialog open={selected !== null} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected !== null ? agentNames[selected] : ""} Agent</DialogTitle>
          </DialogHeader>
          {selected !== null && (
            <>
              <p className="text-xs text-muted-foreground leading-6">{descriptions[selected]}</p>
              <dl className="approval-detail-grid">
                <div>
                  <dt>Available tools</dt>
                  <dd>Search incidents · Retrieve knowledge · Propose plan</dd>
                </div>
                <div>
                  <dt>Permissions</dt>
                  <dd>Read organizational data. Writes require approved action.</dd>
                </div>
                <div>
                  <dt>Last activity</dt>
                  <dd>Completed governance review 3 minutes ago</dd>
                </div>
                <div>
                  <dt>Execution mode</dt>
                  <dd>Demo / simulated integrations</dd>
                </div>
              </dl>
              <Button
                variant="outline"
                onClick={() => {
                  const n = agentNames[selected];
                  if (!n) return;
                  setPaused((a) => (a.includes(n) ? a.filter((x) => x !== n) : [...a, n]));
                  toast.success("Demo agent status updated.");
                }}
              >
                {paused.includes(agentNames[selected] ?? "") ? "Resume agent" : "Pause agent"}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function ActivityPage() {
  const { activity } = useITSM();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [tab, setTab] = useState("Agent activity");
  function download() {
    const b = new Blob(
      [
        [
          "Timestamp,Action",
          ...activity.map((a, i) => `"${i + 1} min ago","${a.replaceAll('"', '""')}"`),
        ].join("\n"),
      ],
      { type: "text/csv" },
    );
    const url = URL.createObjectURL(b);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nexusdesk-audit.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <main className="page-body">
      <Heading
        title="Agent Activity"
        subtitle="Every request, decision, tool call, and outcome. Nothing hidden."
        action={
          <Button variant="outline" size="sm" onClick={download}>
            <Download />
            Export audit log
          </Button>
        }
      />
      <div className="tabs-line">
        {["Agent activity", "Audit log"].map((t) => (
          <Button
            variant="ghost"
            className={tab === t ? "selected" : ""}
            key={t}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-input">
          <Search size={14} />
          <input
            placeholder="Search agent actions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="demo-indicator">Session activity</span>
      </div>
      {activity
        .filter((a) => a.toLowerCase().includes(query.toLowerCase()))
        .map((a, i) => (
          <div className="activity-item" key={i}>
            <div className="agent-icon">
              <Activity size={16} />
            </div>
            <div className="flex-1">
              <Button
                className="h-auto p-0 text-left justify-start whitespace-normal"
                variant="ghost"
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <span>
                  <p>{a}</p>
                  <small>Agent orchestration · {i + 1} min ago</small>
                </span>
                <ChevronDown size={13} />
              </Button>
              {expanded === i && (
                <dl className="approval-detail-grid">
                  <div>
                    <dt>Tool</dt>
                    <dd>ITSM orchestration · Simulation</dd>
                  </div>
                  <div>
                    <dt>Result</dt>
                    <dd>Recorded in session audit trail</dd>
                  </div>
                  <div>
                    <dt>Data accessed</dt>
                    <dd>Demonstration incidents and knowledge</dd>
                  </div>
                  <div>
                    <dt>Approval</dt>
                    <dd>Human oversight policy applies</dd>
                  </div>
                </dl>
              )}
            </div>
            <Pill value="Completed" />
          </div>
        ))}
    </main>
  );
}
export function Memory() {
  const [tab, setTab] = useState("All memory");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[] | null>(null);
  return (
    <main className="page-body">
      <Heading
        title="Organizational Memory"
        subtitle="Context that compounds. Verified knowledge for better decisions."
        action={
          <Button size="sm" variant="outline" asChild>
            <Link to="/skills">
              <Plus />
              Create reusable skill
            </Link>
          </Button>
        }
      />
      <div className="tabs-line">
        {["All memory", "Working", "Episodic", "Knowledge", "Feedback"].map((t) => (
          <Button
            variant="ghost"
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-input">
          <Search size={14} />
          <input
            placeholder="Search organizational memory..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="text-[10px] text-muted-foreground">4 memory records · Demo</span>
      </div>
      <div className="cards-grid">
        {memoryRows
          .filter(
            (m) =>
              (tab === "All memory" || m[1] === tab) &&
              ((m[0] ?? "") + (m[4] ?? "")).toLowerCase().includes(query.toLowerCase()),
          )
          .map((m) => (
            <article className="item-card" key={m[0]}>
              <div className="flex justify-between">
                <div className="agent-icon">
                  <Brain size={16} />
                </div>
                <Pill value={m[1] ?? ""} />
              </div>
              <h3>{m[0]}</h3>
              <p>{m[4]}</p>
              <div className="card-stat">
                <span>{m[3]} confidence</span>
                <span className="confidence">
                  <CheckCircle2 size={11} />
                  Verified
                </span>
              </div>
              <div className="text-[9px] text-muted-foreground mt-3">{m[2]}</div>
              <Button variant="link" className="action-link mt-2" onClick={() => setSelected(m)}>
                View context
                <ArrowUpRight />
              </Button>
            </article>
          ))}
      </div>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.[0]}</DialogTitle>
          </DialogHeader>
          <p className="text-sm leading-7 text-muted-foreground">{selected?.[4]}</p>
          <dl className="approval-detail-grid">
            <div>
              <dt>Source</dt>
              <dd>{selected?.[2]}</dd>
            </div>
            <div>
              <dt>Confidence</dt>
              <dd>{selected?.[3]}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>November 10, 2026</dd>
            </div>
            <div>
              <dt>Last accessed</dt>
              <dd>Today</dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function Knowledge() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All articles");
  const [selected, setSelected] = useState<string[] | null>(null);
  return (
    <main className="page-body">
      <Heading
        title="Knowledge"
        subtitle="The runbooks, policies, and proven solutions your agents rely on."
        action={
          <Button
            size="sm"
            onClick={() =>
              toast.info("Resolve an incident first, then ask AI to draft an article for review.")
            }
          >
            <Plus />
            New article
          </Button>
        }
      />
      <div className="tabs-line">
        {["All articles", "Troubleshooting", "Policies", "Runbooks", "How-To"].map((t) => (
          <Button
            variant="ghost"
            key={t}
            className={category === t ? "selected" : ""}
            onClick={() => setCategory(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-input">
          <Search size={14} />
          <input
            placeholder="Search knowledge articles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Pill value="6 articles" />
      </div>
      <div className="cards-grid">
        {knowledgeRows
          .filter(
            (k) =>
              (category === "All articles" || k[1] === category) &&
              (k[0] ?? "").toLowerCase().includes(query.toLowerCase()),
          )
          .map((k) => (
            <article className="item-card" key={k[0]}>
              <div className="flex justify-between">
                <div className="agent-icon">
                  <BookOpen size={16} />
                </div>
                <Pill value={k[1] ?? ""} />
              </div>
              <h3>{k[0]}</h3>
              <p>Verified operational guidance for consistent, safe service management.</p>
              <div className="card-stat">
                <span>{k[2]}</span>
                <span>{k[3]}</span>
              </div>
              <Button className="action-link mt-3" variant="link" onClick={() => setSelected(k)}>
                Read article
                <ArrowUpRight />
              </Button>
            </article>
          ))}
      </div>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.[0]}</DialogTitle>
            <DialogDescription>{selected?.[1]} · Demonstration article</DialogDescription>
          </DialogHeader>
          <div className="text-sm leading-7 text-muted-foreground">
            <h3 className="font-medium text-foreground">Overview</h3>
            <p>Review the affected service and collect diagnostic context before making changes.</p>
            <h3 className="font-medium text-foreground mt-4">Procedure</h3>
            <ol className="list-decimal pl-4">
              <li>Confirm the incident scope and affected users.</li>
              <li>Review relevant logs and recent changes.</li>
              <li>Propose a remediation with rollback criteria.</li>
              <li>Obtain approval before any high-risk action.</li>
              <li>Verify service health and record the outcome.</li>
            </ol>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function Workflows() {
  const [nodes, setNodes] = useState([
    "Request submitted",
    "Manager approval",
    "Create IT task",
    "Provision account",
    "Assign laptop",
    "Notify employee",
    "Complete",
  ]);
  const [selected, setSelected] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [workflow, setWorkflow] = useState("Employee onboarding");
  const [published, setPublished] = useState(false);
  return (
    <main className="page-body">
      <Heading
        title="Workflows"
        subtitle="From natural-language intent to visible, governed processes."
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/">
                <Bot />
                Build with AI
              </Link>
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPublished(true);
                toast.success(
                  "Workflow saved as a session draft. Production publication requires approval.",
                );
              }}
            >
              <ShieldCheck />
              Save draft
            </Button>
          </div>
        }
      />
      <div className="toolbar">
        <select
          className="filter-select"
          aria-label="Workflow"
          value={workflow}
          onChange={(e) => {
            setWorkflow(e.target.value);
            setPublished(false);
            setNodes(
              e.target.value === "Laptop provisioning"
                ? [
                    "Request submitted",
                    "Manager approval",
                    "Check inventory",
                    "Assign laptop",
                    "Notify employee",
                    "Complete",
                  ]
                : [
                    "Request submitted",
                    "Manager approval",
                    "Create IT task",
                    "Provision account",
                    "Assign laptop",
                    "Notify employee",
                    "Complete",
                  ],
            );
          }}
        >
          <option>Employee onboarding</option>
          <option>Laptop provisioning</option>
        </select>
        <div className="flex gap-2">
          <Pill value={published ? "Draft saved" : "Draft"} />
          <span className="text-[10px] text-muted-foreground">
            Version 1.0 · {nodes.length} steps
          </span>
        </div>
      </div>
      <div className="workflow-canvas">
        {nodes.map((n, i) => (
          <Fragment key={i}>
            <Button
              variant="outline"
              className="workflow-node justify-start h-auto"
              onClick={() => {
                setSelected(i);
                setName(n);
              }}
            >
              {i === 0 ? (
                <Play size={15} />
              ) : n.includes("approval") ? (
                <ShieldCheck size={15} />
              ) : i === nodes.length - 1 ? (
                <CheckCircle2 size={15} />
              ) : (
                <Workflow size={15} />
              )}
              <span>{n}</span>
              <MoreHorizontal size={14} className="ml-auto text-muted-foreground" />
            </Button>
            {i < nodes.length - 1 && <div className="workflow-connector" />}
          </Fragment>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() =>
            setNodes((n) => [...n.slice(0, -1), "New task", n[n.length - 1] ?? "Complete"])
          }
        >
          <Plus />
          Add step
        </Button>
      </div>
      <Dialog open={selected !== null} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit workflow step</DialogTitle>
          </DialogHeader>
          <label className="text-xs">
            Step name
            <input
              className="w-full border bg-background rounded-md p-3 mt-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="flex gap-2">
            <Button
              disabled={!name.trim()}
              onClick={() => {
                setNodes((n) => n.map((x, i) => (i === selected ? name : x)));
                setSelected(null);
              }}
            >
              Save step
            </Button>
            <Button
              variant="destructive"
              disabled={selected === 0 || selected === nodes.length - 1}
              onClick={() => {
                setNodes((n) => n.filter((_, i) => i !== selected));
                setSelected(null);
              }}
            >
              Remove step
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
const chartData = [
  { day: "Mon", ai: 22, manual: 12 },
  { day: "Tue", ai: 31, manual: 17 },
  { day: "Wed", ai: 27, manual: 13 },
  { day: "Thu", ai: 40, manual: 19 },
  { day: "Fri", ai: 35, manual: 14 },
  { day: "Sat", ai: 48, manual: 11 },
  { day: "Sun", ai: 43, manual: 9 },
];
export function Overview({ analytics = false }: { analytics?: boolean }) {
  const { incidents, approvals, activity } = useITSM();
  return (
    <main className="page-body">
      <Heading
        title={analytics ? "Analytics" : "Overview"}
        subtitle={
          analytics
            ? "Understand resolution trends, automation, and the decisions behind them."
            : "A clear picture of your service operations. A smarter way forward."
        }
        action={
          <select className="filter-select" aria-label="Reporting period">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
          </select>
        }
      />
      <Metrics />
      <div className="lower-grid">
        <section>
          <div className="section-title">
            <h2>Incidents over time</h2>
            <div className="flex gap-3 text-[10px]">
              <span className="text-primary">● AI resolved</span>
              <span className="text-info">● Manually resolved</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  dataKey="ai"
                  stroke="var(--primary)"
                  fill="var(--success-subtle)"
                  strokeWidth={2}
                />
                <Area
                  dataKey="manual"
                  stroke="var(--info)"
                  fill="var(--info-subtle)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section>
          <div className="section-title">
            <h2>Top recurring issues</h2>
          </div>
          {[
            ["VPN authentication", "34%", 78],
            ["Application access", "24%", 58],
            ["Email & collaboration", "18%", 43],
            ["Hardware provisioning", "14%", 33],
            ["Other", "10%", 25],
          ].map(([l, v, w]) => (
            <div className="py-3" key={l}>
              <div className="flex justify-between text-xs mb-2">
                <span>{l}</span>
                <span className="text-muted-foreground">{v}</span>
              </div>
              <progress className="w-full h-1.5 accent-primary" value={w} max={100} />
            </div>
          ))}
        </section>
      </div>
      <div className="insight my-7">
        <strong className="flex items-center gap-2">
          <Brain size={16} />
          AI insight
        </strong>
        <p>
          VPN incidents increased 34% this week. 72% share the same authentication timeout pattern.
        </p>
        <Button variant="link" className="action-link" asChild>
          <Link to="/">
            Investigate in Command Center
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
      <div className="lower-grid">
        <section>
          <div className="section-title">
            <h2>Critical incidents</h2>
            <Button variant="link" className="action-link" asChild>
              <Link to="/incidents">
                View incidents
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {incidents
            .filter((i) => i.priority === "P1" || i.priority === "P2")
            .map((i) => (
              <div className="activity-item" key={i.id}>
                <TriangleAlert size={15} className="text-destructive" />
                <div>
                  <p>{i.title}</p>
                  <small>
                    {i.id} · {i.team}
                  </small>
                </div>
                <Pill value={i.status} />
              </div>
            ))}
        </section>
        <section>
          <div className="section-title">
            <h2>Pending approvals</h2>
            <Button variant="link" className="action-link" asChild>
              <Link to="/approvals">
                Review all
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {approvals
            .filter((a) => a.status === "Pending")
            .slice(0, 3)
            .map((a) => (
              <div className="activity-item" key={a.id}>
                <ShieldCheck size={15} className="text-warning" />
                <div>
                  <p>{a.title}</p>
                  <small>{a.requestedBy}</small>
                </div>
                <Pill value={a.risk} />
              </div>
            ))}
        </section>
      </div>
    </main>
  );
}
const records: Record<
  string,
  { headers: string[]; rows: string[][]; title: string; subtitle: string }
> = {
  "service-requests": {
    title: "Service Requests",
    subtitle: "Everyday requests, intelligently classified and routed.",
    headers: ["Request", "Title", "Requested by", "Category", "Status", "Assigned team"],
    rows: [
      [
        "REQ-2048",
        "New employee laptop",
        "Emily Davis",
        "Hardware",
        "In progress",
        "Hardware Support",
      ],
      ["REQ-2047", "Figma access", "James Wilson", "Software", "Pending", "Identity & Access"],
      ["REQ-2046", "Password reset", "Olivia Brown", "Access", "Resolved", "Service Desk"],
      ["REQ-2045", "Employee onboarding", "Michael Chen", "Onboarding", "Pending", "IT Operations"],
      [
        "REQ-2044",
        "Salesforce application access",
        "Sofia Martinez",
        "Software",
        "Open",
        "Identity & Access",
      ],
    ],
  },
  changes: {
    title: "Changes",
    subtitle: "Plan and deploy with evidence-based risk analysis and clear rollback paths.",
    headers: ["Change", "Title", "Risk", "Status", "Scheduled", "Requested by"],
    rows: [
      [
        "CHG-0312",
        "Deploy customer portal v2.4",
        "High",
        "Pending",
        "Tonight, 22:00",
        "Platform Engineering",
      ],
      [
        "CHG-0311",
        "Upgrade VPN gateway firmware",
        "High",
        "Approved",
        "Nov 14, 02:00",
        "Network Operations",
      ],
      [
        "CHG-0310",
        "Update onboarding workflow",
        "Medium",
        "Pending",
        "Nov 15, 09:00",
        "IT Operations",
      ],
      [
        "CHG-0309",
        "Expand database storage",
        "Low",
        "Completed",
        "Nov 10, 23:00",
        "Platform Engineering",
      ],
    ],
  },
  assets: {
    title: "Assets",
    subtitle: "Your devices, infrastructure, and services — connected to their context.",
    headers: ["Asset", "Name", "Type", "Owner", "Status", "Location"],
    rows: [
      ["AST-1001", "MacBook Pro 14”", "Laptop", "Emily Davis", "Active", "San Francisco"],
      [
        "AST-1002",
        "VPN Authentication Gateway",
        "Network Device",
        "Network Operations",
        "Active",
        "US West",
      ],
      ["AST-1003", "Production API Server", "Server", "Platform Engineering", "Active", "US East"],
      ["AST-1004", "Dell UltraSharp 27”", "Desktop", "James Wilson", "Active", "New York"],
      ["AST-1005", "Microsoft 365 E5", "Software", "IT Operations", "Active", "Cloud"],
      [
        "AST-1006",
        "AWS Production Cluster",
        "Cloud Resource",
        "Platform Engineering",
        "Active",
        "US West",
      ],
    ],
  },
  users: {
    title: "Users",
    subtitle: "The people and teams behind your service operations.",
    headers: ["Name", "Email", "Department", "Role", "Status"],
    rows: [
      ["Alex Morgan", "alex@example.test", "IT Operations", "Platform Admin", "Active"],
      ["Sarah Chen", "sarah@example.test", "IT Operations", "IT Manager", "Active"],
      ["Jordan Lee", "jordan@example.test", "Service Desk", "IT Agent", "Active"],
      ["Emily Davis", "emily@example.test", "Marketing", "Employee", "Active"],
      ["James Wilson", "james@example.test", "Security", "Auditor", "Active"],
    ],
  },
  skills: {
    title: "Reusable Skills",
    subtitle: "Proven operational procedures, with explicit boundaries and success criteria.",
    headers: ["Skill", "Allowed agent", "Risk", "Approval policy", "Success rate", "Last executed"],
    rows: [
      [
        "Reset Employee Password",
        "Service Request Agent",
        "Low",
        "Policy-controlled",
        "99.2%",
        "Today",
      ],
      ["Provision Laptop", "Asset Agent", "Medium", "Manager approval", "98.1%", "Today"],
      ["Restart VPN Gateway", "Incident Agent", "High", "Always required", "96.8%", "Yesterday"],
      [
        "Create Employee Account",
        "Service Request Agent",
        "Medium",
        "Manager approval",
        "99.1%",
        "Yesterday",
      ],
      [
        "Deploy Application Update",
        "Change Management Agent",
        "High",
        "Always required",
        "97.4%",
        "Nov 10",
      ],
    ],
  },
};
export function RecordsPage({ kind }: { kind: string }) {
  const config = records[kind] ?? {
    title: "Records",
    subtitle: "Workspace records",
    headers: [],
    rows: [],
  };
  const [rows, setRows] = useState(config.rows);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[] | null>(null);
  const [create, setCreate] = useState(false);
  const [title, setTitle] = useState("");
  return (
    <main className="page-body">
      <Heading
        title={config.title}
        subtitle={config.subtitle}
        action={
          <Button size="sm" onClick={() => setCreate(true)}>
            <Plus />
            New{" "}
            {kind === "assets"
              ? "asset"
              : kind === "changes"
                ? "change"
                : kind === "users"
                  ? "user"
                  : kind === "skills"
                    ? "skill"
                    : "request"}
          </Button>
        }
      />
      <div className="toolbar">
        <div className="search-input">
          <Search size={14} />
          <input
            placeholder={`Search ${config.title.toLowerCase()}...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="demo-indicator">Demo records</span>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {config.headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows
              .filter((r) => r.join(" ").toLowerCase().includes(query.toLowerCase()))
              .map((r, i) => (
                <tr
                  key={i}
                  tabIndex={0}
                  onClick={() => setSelected(r)}
                  onKeyDown={(e) => e.key === "Enter" && setSelected(r)}
                >
                  {r.map((v, j) => (
                    <td key={j}>
                      {[
                        "High",
                        "Low",
                        "Medium",
                        "Pending",
                        "Active",
                        "Approved",
                        "Resolved",
                      ].includes(v) ? (
                        <Pill value={v} />
                      ) : j === 0 ? (
                        <strong>{v}</strong>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>{rows.length} records</span>
        <span>Demonstration workspace</span>
      </div>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.[kind === "users" || kind === "skills" ? 0 : 1]}</DialogTitle>
          </DialogHeader>
          <dl className="approval-detail-grid">
            {selected?.map((v, i) => (
              <div key={i}>
                <dt>{config.headers[i]}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {kind === "changes" && (
            <div className="insight">
              <strong>AI risk analysis</strong>
              <p>
                This operation affects a production service. An approved rollback plan and
                maintenance window are required. No live execution tools are connected.
              </p>
            </div>
          )}
          {kind === "skills" && (
            <>
              <h3 className="text-xs font-semibold">Execution steps</h3>
              <ol className="text-xs leading-7 list-decimal pl-4">
                <li>Validate the request and required inputs.</li>
                <li>Retrieve relevant policy and context.</li>
                <li>Obtain required approval.</li>
                <li>Execute through an authorized tool.</li>
                <li>Verify success criteria and store outcome.</li>
              </ol>
            </>
          )}
          <Button size="sm" asChild>
            <Link to="/" onClick={() => setSelected(null)}>
              Ask AI about this
              <ArrowUpRight />
            </Link>
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={create} onOpenChange={setCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create {config.title.toLowerCase().replace(/s$/, "")}</DialogTitle>
            <DialogDescription>Add a record to this demonstration session.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // Defaults go by column name: each record type orders its columns differently.
              const r = config.headers.map((h, i) =>
                i === 0 && kind !== "users" && kind !== "skills"
                  ? "NEW-" + Date.now().toString().slice(-4)
                  : i === (kind === "users" || kind === "skills" ? 0 : 1)
                    ? title
                    : h === "Status"
                      ? "Pending"
                      : /Assigned|Owner/.test(h)
                        ? "Unassigned"
                        : "—",
              );
              setRows((a) => [r, ...a]);
              setCreate(false);
              setTitle("");
              toast.success("Demo record created.");
            }}
          >
            <label className="text-xs">
              Name / title
              <input
                className="border rounded-md p-3 w-full bg-background mt-2"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <Button className="mt-4" type="submit">
              Create record
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
export function SettingsPage() {
  const [level, setLevel] = useState("2");
  const [retention, setRetention] = useState("365");
  const [notifications, setNotifications] = useState(true);
  return (
    <main className="page-body">
      <Heading
        title="Settings"
        subtitle="Define the boundaries. Your agents operate within them."
      />
      <div className="tabs-line">
        <Button variant="ghost" className="selected">
          Organization
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/agents">Agent permissions</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/users">User roles</Link>
        </Button>
      </div>
      <section className="max-w-3xl">
        <div className="settings-row">
          <div>
            <h3>Autonomy level</h3>
            <p>High-risk actions always require human approval.</p>
          </div>
          <select
            className="filter-select"
            aria-label="Autonomy level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="1">Level 1 · Recommend only</option>
            <option value="2">Level 2 · Low-risk execution</option>
            <option value="3">Level 3 · Policy-controlled execution</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <h3>Memory retention</h3>
            <p>How long organizational outcomes are retained.</p>
          </div>
          <select
            className="filter-select"
            aria-label="Memory retention"
            value={retention}
            onChange={(e) => setRetention(e.target.value)}
          >
            <option value="90">90 days</option>
            <option value="365">1 year</option>
            <option value="730">2 years</option>
          </select>
        </div>
        <div className="settings-row">
          <div>
            <h3>Approval notifications</h3>
            <p>Notify administrators when an action needs review.</p>
          </div>
          <Switch
            checked={notifications}
            onCheckedChange={setNotifications}
            aria-label="Approval notifications"
          />
        </div>
        <div className="settings-row">
          <div>
            <h3>AI planning model</h3>
            <p>Secure server-side planning. Live tool execution is not connected.</p>
          </div>
          <span className="pill">Claude Sonnet 5</span>
        </div>
        <div className="settings-row">
          <div>
            <h3>Workspace account</h3>
            <p>Sign in to access your private organization and saved conversations.</p>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link to="/auth">
              Manage account
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <Button
          className="mt-6"
          onClick={() => toast.success("Demo preferences saved for this session.")}
        >
          Save preferences
        </Button>
      </section>
    </main>
  );
}
