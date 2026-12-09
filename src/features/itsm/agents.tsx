import { useState } from "react";
import {
  Bot,
  ArrowRight,
  Play,
  Plus,
  ShieldCheck,
  Search,
  Wrench,
  Zap,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Heading, Pill } from "./modules";
import { useITSM } from "./store";
import {
  agentCatalog,
  playbooks,
  routeTask,
  riskOf,
  agentCanActAlone,
  type AgentProfile,
  type Autonomy,
} from "./agent-catalog";

const autonomies: Autonomy[] = ["Suggest only", "Approval required", "Autonomous (low risk)"];
const categories = ["All", "Orchestration", "Operations", "Fulfillment", "Intelligence", "Control"];
const nameOf = (list: AgentProfile[], id: string) => list.find((a) => a.id === id)?.name ?? id;

export function AgentsHub() {
  const { log } = useITSM();
  const [agents, setAgents] = useState(agentCatalog);
  const [paused, setPaused] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "" });
  const [task, setTask] = useState("VPN is down for the London office");
  const [run, setRun] = useState<{ ids: string[]; risk: string; step: number } | null>(null);

  const shown = agents.filter(
    (a) =>
      (cat === "All" || a.category === cat) &&
      `${a.name} ${a.description} ${a.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase()),
  );
  const agent = agents.find((a) => a.id === selected);
  const total = agents.reduce((s, a) => s + a.tasks, 0);
  const hours = agents.reduce((s, a) => s + a.savedHours, 0);
  const update = (id: string, patch: Partial<AgentProfile>) =>
    setAgents((l) => l.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  function simulate() {
    if (!task.trim()) return;
    const ids = routeTask(task);
    const risk = riskOf(task);
    setRun({ ids, risk, step: 0 });
    log(`Orchestration simulated: "${task}" → ${ids.length} agents · ${risk} risk`);
    ids.forEach((_, i) =>
      setTimeout(() => setRun((r) => (r ? { ...r, step: i + 1 } : r)), 450 * (i + 1)),
    );
  }

  return (
    <main className="page-body">
      <Heading
        title="AI Agents"
        subtitle="A governed digital workforce. Configure, test and orchestrate every agent."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} /> New agent
          </Button>
        }
      />
      <div className="metrics-strip">
        {[
          ["Active agents", `${agents.length - paused.length}/${agents.length}`],
          ["Tasks this month", total.toLocaleString()],
          ["Hours saved", hours.toLocaleString()],
          ["Policy violations", "0"],
        ].map(([l, v]) => (
          <div className="metric" key={l}>
            <div className="metric-top">{l}</div>
            <div className="metric-number">{v}</div>
          </div>
        ))}
      </div>
      <Tabs defaultValue="catalog">
        <TabsList>
          <TabsTrigger value="catalog">Agent catalog</TabsTrigger>
          <TabsTrigger value="orchestrator">Orchestrator</TabsTrigger>
          <TabsTrigger value="playbooks">Playbooks</TabsTrigger>
          <TabsTrigger value="guardrails">Guardrails</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog">
          <div className="toolbar">
            <div className="search-input">
              <Search size={14} />
              <input
                placeholder="Search agents or skills..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {categories.map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={cat === c ? "default" : "outline"}
                  onClick={() => setCat(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>
          <div className="cards-grid">
            {shown.map((a) => (
              <article className="item-card" key={a.id}>
                <div className="flex justify-between items-center">
                  <div className="agent-icon">
                    <Bot size={18} />
                  </div>
                  <Pill value={paused.includes(a.id) ? "Paused" : "Active"} />
                </div>
                <h3>{a.name} Agent</h3>
                <div className="text-[11px] text-muted-foreground">
                  {a.category} · {a.model} · {a.autonomy}
                </div>
                <p>{a.description}</p>
                <div className="flex flex-wrap gap-1 my-2">
                  {a.skills.slice(0, 3).map((s) => (
                    <span key={s} className="pill">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="h-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={a.trend.map((v) => ({ v }))}>
                      <Line dataKey="v" dot={false} strokeWidth={1.5} stroke="var(--primary)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="card-stat">
                  <div>
                    Tasks<strong>{a.tasks.toLocaleString()}</strong>
                  </div>
                  <div>
                    Success<strong className="text-success">{a.success}%</strong>
                  </div>
                  <div>
                    Avg time<strong>{a.avgHandle}</strong>
                  </div>
                </div>
                <Button
                  variant="link"
                  className="action-link mt-3"
                  onClick={() => setSelected(a.id)}
                >
                  Configure agent <ArrowRight size={12} />
                </Button>
              </article>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orchestrator">
          <section className="item-card">
            <h3>Test the orchestrator</h3>
            <p>
              Describe a task. The Supervisor routes it to specialists, Governance checks risk, and
              Verification confirms the outcome. Simulated only.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mt-3">
              <Input
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="e.g. New hire needs a laptop and Salesforce access"
              />
              <Button onClick={simulate}>
                <Play size={14} /> Run simulation
              </Button>
            </div>
            {run && (
              <div className="mt-4">
                <div className="text-xs mb-2">
                  Risk: <Pill value={run.risk} /> ·{" "}
                  {agentCanActAlone("Autonomous (low risk)", run.risk as never)
                    ? "Agents may complete this alone"
                    : "Human approval required before execution"}
                </div>
                <ol className="space-y-2">
                  {run.ids.map((id, i) => (
                    <li key={id} className="flex items-center gap-2 text-sm">
                      {i < run.step ? (
                        <CheckCircle2 size={14} className="text-success" />
                      ) : (
                        <Clock size={14} className="text-muted-foreground" />
                      )}
                      <strong>{nameOf(agents, id)} Agent</strong>
                      <span className="text-muted-foreground text-xs">
                        {i < run.step
                          ? agents.find((a) => a.id === id)?.skills[0] + " complete"
                          : "Waiting"}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
          <section className="item-card mt-4">
            <h3>Handoff map</h3>
            <div className="space-y-1 mt-2 text-sm">
              {agents
                .filter((a) => a.handoffs.length)
                .map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center gap-1">
                    <strong>{a.name}</strong>
                    <ArrowRight size={12} />
                    {a.handoffs.map((h) => (
                      <span key={h} className="pill">
                        {nameOf(agents, h)}
                      </span>
                    ))}
                  </div>
                ))}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="playbooks">
          <div className="cards-grid">
            {playbooks.map((p) => (
              <article className="item-card" key={p.name}>
                <div className="agent-icon">
                  <Zap size={18} />
                </div>
                <h3>{p.name}</h3>
                <div className="flex flex-wrap items-center gap-1 my-2 text-xs">
                  {p.agents.map((id, i) => (
                    <span key={id} className="flex items-center gap-1">
                      {i > 0 && <ArrowRight size={10} />}
                      <span className="pill">{nameOf(agents, id)}</span>
                    </span>
                  ))}
                </div>
                <div className="card-stat">
                  <div>
                    Runs<strong>{p.runs}</strong>
                  </div>
                  <div>
                    Success<strong className="text-success">{p.success}%</strong>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    log(`Playbook simulated: ${p.name}`);
                    toast.success(`${p.name} simulated. No real systems changed.`);
                  }}
                >
                  <Play size={12} /> Run in simulation
                </Button>
              </article>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="guardrails">
          <section className="item-card">
            <h3>
              <ShieldCheck size={16} className="inline mr-1" />
              Global guardrails
            </h3>
            <ul className="text-sm space-y-2 mt-2 list-disc pl-5">
              <li>High and critical risk actions always require human approval.</li>
              <li>
                Destructive actions (delete, bulk change, permissions) are blocked without a named
                approver.
              </li>
              <li>Every agent action is written to the audit log with evidence.</li>
              <li>
                Infrastructure actions stay simulated until an authorized integration is connected.
              </li>
            </ul>
          </section>
          <div className="cards-grid mt-4">
            {agents.map((a) => (
              <article className="item-card" key={a.id}>
                <h3>{a.name}</h3>
                <ul className="text-xs list-disc pl-4 space-y-1">
                  {a.guardrails.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!agent} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {agent && (
            <>
              <DialogHeader>
                <DialogTitle>{agent.name} Agent</DialogTitle>
                <DialogDescription>{agent.description}</DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="skills">Skills & tools</TabsTrigger>
                  <TabsTrigger value="config">Configuration</TabsTrigger>
                </TabsList>
                <TabsContent value="overview">
                  <dl className="approval-detail-grid">
                    <div>
                      <dt>Ticket deflection</dt>
                      <dd>{agent.deflection}%</dd>
                    </div>
                    <div>
                      <dt>Hours saved</dt>
                      <dd>{agent.savedHours}</dd>
                    </div>
                    <div>
                      <dt>Triggers</dt>
                      <dd>{agent.triggers.join(" · ")}</dd>
                    </div>
                    <div>
                      <dt>Hands off to</dt>
                      <dd>{agent.handoffs.map((h) => nameOf(agents, h)).join(", ") || "—"}</dd>
                    </div>
                  </dl>
                </TabsContent>
                <TabsContent value="skills">
                  <div className="flex flex-wrap gap-1 mb-3">
                    {agent.skills.map((s) => (
                      <span key={s} className="pill">
                        {s}
                      </span>
                    ))}
                  </div>
                  {agent.tools.map((tl) => (
                    <div key={tl.name} className="flex justify-between text-sm py-1 border-b">
                      <span>
                        <Wrench size={12} className="inline mr-1" />
                        {tl.name}
                      </span>
                      <Pill value={tl.access} />
                    </div>
                  ))}
                </TabsContent>
                <TabsContent value="config" className="space-y-3">
                  <label className="text-xs block">
                    Autonomy level
                    <Select
                      value={agent.autonomy}
                      onValueChange={(v) => {
                        update(agent.id, { autonomy: v as Autonomy });
                        log(`${agent.name} Agent autonomy set to ${v}`);
                      }}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {autonomies.map((x) => (
                          <SelectItem key={x} value={x}>
                            {x}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </label>
                  <div className="flex justify-between items-center text-sm">
                    <span>Agent enabled</span>
                    <Switch
                      checked={!paused.includes(agent.id)}
                      disabled={agent.id === "governance"}
                      onCheckedChange={(on) => {
                        setPaused((p) => (on ? p.filter((x) => x !== agent.id) : [...p, agent.id]));
                        log(`${agent.name} Agent ${on ? "resumed" : "paused"}`);
                      }}
                    />
                  </div>
                  {agent.id === "governance" && (
                    <p className="text-xs text-muted-foreground">Governance cannot be paused.</p>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New custom agent</DialogTitle>
            <DialogDescription>Custom agents start in "Suggest only" mode.</DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Agent name, e.g. Security Triage"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
          <Textarea
            placeholder="What should this agent do?"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
          <Button
            disabled={!draft.name.trim()}
            onClick={() => {
              setAgents((l) => [
                ...l,
                {
                  ...agentCatalog[0]!,
                  id: `custom-${l.length}`,
                  name: draft.name.trim(),
                  category: "Operations",
                  description: draft.description || "Custom agent.",
                  autonomy: "Suggest only",
                  tasks: 0,
                  success: 0,
                  savedHours: 0,
                  deflection: 0,
                  avgHandle: "—",
                  trend: Array(12).fill(0),
                  handoffs: ["governance"],
                  skills: ["Custom instructions"],
                  guardrails: ["Suggest only until promoted by an administrator"],
                },
              ]);
              log(`Custom agent created: ${draft.name}`);
              setDraft({ name: "", description: "" });
              setCreating(false);
              toast.success("Agent created for this session.");
            }}
          >
            Create agent
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
