import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Activity,
  TriangleAlert,
  Check,
  Workflow,
  Monitor,
  Network,
  Plus,
  Paperclip,
  ChevronDown,
  Bot,
  BookOpen,
  Brain,
  Clock,
  ChartNoAxesCombined,
  CheckCircle2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Conversation, ConversationContent } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Tool, ToolHeader, ToolContent } from "@/components/ai-elements/tool";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { toast } from "sonner";
import mark from "@/assets/agentic-mark.png";
import { supabase } from "@/integrations/supabase/client";
import { useITSM } from "./store";
import { proposedPlan, type Risk } from "./data";
import { planRequest } from "./planner.functions";
const suggestions = [
  {
    icon: Network,
    title: "Investigate the VPN outage",
    sub: "Find the root cause and propose a resolution",
    prompt: "Investigate the VPN outage and fix it.",
  },
  {
    icon: Workflow,
    title: "Build an onboarding workflow",
    sub: "From manager approval to day-one readiness",
    prompt: "Create an onboarding workflow for new employees.",
  },
  {
    icon: TriangleAlert,
    title: "Triage critical incidents",
    sub: "Prioritize and assign to the right team",
    prompt: "Assign all critical network incidents to the networking team.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Explore incident trends",
    sub: "Understand what changed this week",
    prompt: "Investigate why VPN incidents increased this week.",
  },
];
export function Metrics() {
  return (
    <div className="metrics-strip">
      {[
        { icon: Bot, label: "AI tasks today", value: "148", change: "↗ 23%" },
        { icon: CheckCircle2, label: "AI resolution rate", value: "87.2%", change: "↗ 5.4%" },
        { icon: Clock, label: "Avg. resolution time", value: "12m", change: "↘ 18%" },
        { icon: Workflow, label: "Automation rate", value: "76%", change: "↗ 8.2%" },
      ].map((m) => (
        <div className="metric" key={m.label}>
          <div className="metric-top">
            <m.icon size={12} />
            {m.label}
          </div>
          <div className="metric-number">
            {m.value}
            <span className="metric-change">{m.change}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
export function CommandCenter({ threadId }: { threadId?: string }) {
  const { user, mode, setMode, activity, approvals, setApprovals, setIncidents, log } = useITSM();
  const [input, setInput] = useState("");
  const [request, setRequest] = useState("");
  const [thinking, setThinking] = useState(false);
  const [response, setResponse] = useState("");
  const [stage, setStage] = useState<"idle" | "plan" | "executing" | "resolved" | "rejected">(
    "idle",
  );
  const [threads, setThreads] = useState<{ id: string; title: string }[]>([]);
  const [history, setHistory] = useState<{ role: string; text: string }[]>([]);
  const [edited, setEdited] = useState("");
  const [modify, setModify] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();
  const planner = useServerFn(planRequest);
  const plan = proposedPlan(request);
  useEffect(() => {
    area.current?.focus();
    setStage("idle");
    setRequest("");
    setResponse("");
    if (user) {
      void supabase
        .from("conversations")
        .select("id,title")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setThreads(data ?? []));
      if (threadId)
        void supabase
          .from("messages")
          .select("role,parts")
          .eq("conversation_id", threadId)
          .order("created_at")
          .then(({ data }) =>
            setHistory(
              (data ?? []).map((r) => ({
                role: r.role,
                text: Array.isArray(r.parts)
                  ? r.parts
                      .map((p) =>
                        p && typeof p === "object" && "text" in p ? String(p["text"]) : "",
                      )
                      .join("")
                  : "",
              })),
            ),
          );
      else setHistory([]);
    }
  }, [threadId, user]);
  async function submit(text: string) {
    if (!text.trim() || thinking) return;
    setRequest(text);
    setInput("");
    setThinking(true);
    setResponse("");
    setStage("idle");
    setEdited("");
    setModify(false);
    log("Supervisor Agent received: " + text);
    if (mode === "live") {
      if (!user) {
        toast.error("Sign in to use saved AI conversations.");
        setThinking(false);
        return;
      }
      let id = threadId;
      if (!id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("organization_id")
          .eq("id", user.id)
          .single();
        if (!profile) {
          toast.error("Your workspace is not ready.");
          setThinking(false);
          return;
        }
        const { data, error } = await supabase
          .from("conversations")
          .insert({
            title: text.slice(0, 65),
            organization_id: profile.organization_id,
            user_id: user.id,
          })
          .select("id")
          .single();
        if (error || !data) {
          toast.error("Could not save conversation");
          setThinking(false);
          return;
        }
        id = data.id;
        await navigate({ to: "/conversations/$threadId", params: { threadId: id } });
      }
      try {
        const stream = await planner({ data: { conversationId: id, request: text } });
        for await (const chunk of stream) {
          if ("text" in chunk && chunk.text) setResponse((r) => r + chunk.text);
          if ("error" in chunk) toast.error(chunk.error);
        }
        setThinking(false);
        area.current?.focus();
        return;
      } catch {
        toast.error("AI planning failed. Your input is preserved.");
        setInput(text);
        setThinking(false);
        return;
      }
    }
    await new Promise((r) => setTimeout(r, 1100));
    log("Knowledge Agent retrieved 14 similar incidents and the VPN recovery runbook");
    log("Governance Agent requires human approval before execution");
    setThinking(false);
    setStage("plan");
    setApprovals((a) => [
      {
        id: "APR-" + Date.now(),
        title: proposedPlan(text).title,
        risk: proposedPlan(text).risk,
        status: "Pending",
        requestedBy: "Supervisor Agent",
      },
      ...a,
    ]);
    area.current?.focus();
  }
  async function execute() {
    if (mode !== "demo") {
      toast.info("Infrastructure tools are not connected. No live action was taken.");
      return;
    }
    setStage("executing");
    log("Administrator approved the proposed action (simulation)");
    await new Promise((r) => setTimeout(r, 950));
    log("Incident Agent restarted the gateway (simulation)");
    await new Promise((r) => setTimeout(r, 950));
    log("Verification Agent confirmed 99.8% authentication success (simulation)");
    setStage("resolved");
    setApprovals((a) =>
      a.map((x) =>
        x.title === plan.title && x.status === "Pending" ? { ...x, status: "Executed" } : x,
      ),
    );
    if (/vpn|outage/i.test(request))
      setIncidents((a) => a.map((i) => (i.id === "INC-1042" ? { ...i, status: "Resolved" } : i)));
    log("Memory Agent recorded verified recovery outcome (simulation)");
    toast.success("Simulated remediation verified and recorded.");
  }
  return (
    <main className="page-body">
      <div className="page-heading">
        <div>
          <div className="eyebrow">Your AI operations workspace</div>
          <h1>AI Command Center</h1>
          <p className="subheading">
            One conversation. The right agents. Every action in your control.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="live-label">
            <span className="status-dot" />
            All systems operational
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStage("idle");
              setRequest("");
              setResponse("");
              setHistory([]);
              void navigate({ to: "/" });
            }}
          >
            <Plus size={13} />
            New conversation
          </Button>
        </div>
      </div>
      <div className="workspace-grid">
        <div>
          <div className="command-intro">
            <div className="agent-emblem">
              <img src={mark} alt="NexusDesk" />
            </div>
            <div>
              <h2>What would you like to do?</h2>
              <p>Your agents are ready to investigate, plan, and take action.</p>
            </div>
          </div>
          {threads.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {threads.slice(0, 3).map((t) => (
                <Button variant="outline" size="sm" asChild key={t.id}>
                  <Link to="/conversations/$threadId" params={{ threadId: t.id }}>
                    {t.title.slice(0, 26)}
                  </Link>
                </Button>
              ))}
            </div>
          )}
          {(request || history.length > 0) && (
            <Conversation className="conversation-transcript">
              <ConversationContent>
                {history.map((h, i) => (
                  <Message key={i} from={h.role === "user" ? "user" : "assistant"}>
                    <MessageContent>
                      <MessageResponse>{h.text}</MessageResponse>
                    </MessageContent>
                  </Message>
                ))}
                {request && (
                  <Message from="user">
                    <MessageContent>{request}</MessageContent>
                  </Message>
                )}
                {thinking && (
                  <Message from="assistant">
                    <MessageContent>
                      <Shimmer>Coordinating agents and reviewing organizational context...</Shimmer>
                    </MessageContent>
                  </Message>
                )}
                {response && (
                  <Message from="assistant">
                    <MessageContent>
                      <MessageResponse>{response}</MessageResponse>
                    </MessageContent>
                  </Message>
                )}
                {stage !== "idle" && (
                  <Message from="assistant">
                    <MessageContent>
                      <MessageResponse>
                        I reviewed the relevant context. Here is the proposed plan, pending your
                        approval.
                      </MessageResponse>
                      <Tool defaultOpen={false}>
                        <ToolHeader
                          type="tool-retrieve"
                          title="Incident history & organizational knowledge"
                          state="output-available"
                        />
                        <ToolContent>
                          <p className="text-xs">
                            {plan.evidence}. Demonstration data, not live system evidence.
                          </p>
                        </ToolContent>
                      </Tool>
                    </MessageContent>
                  </Message>
                )}
              </ConversationContent>
            </Conversation>
          )}
          {(stage === "plan" ||
            stage === "executing" ||
            stage === "resolved" ||
            stage === "rejected") && (
            <div className="plan-panel">
              <div className="section-title">
                <span className="eyebrow">Proposed action</span>
                <span className="demo-indicator">Simulation</span>
              </div>
              <h3>{edited || plan.title}</h3>
              <div className="flex gap-2 mb-3">
                <span className="pill high">{plan.risk} risk</span>
                <span className="pill">{plan.confidence}% confidence</span>
                <span className="pill Pending">Approval required</span>
              </div>
              {plan.steps.map((s, i) => (
                <div className="plan-step" key={s}>
                  <span className="step-number">
                    {stage === "resolved" ? <Check size={10} /> : i + 1}
                  </span>
                  {s}
                </div>
              ))}
              <dl className="approval-detail-grid">
                <div>
                  <dt>Evidence</dt>
                  <dd>{plan.evidence}</dd>
                </div>
                <div>
                  <dt>Expected impact</dt>
                  <dd>{plan.impact}</dd>
                </div>
                <div>
                  <dt>Rollback plan</dt>
                  <dd>{plan.rollback}</dd>
                </div>
                <div>
                  <dt>Tools / modules</dt>
                  <dd>Incidents · Knowledge · Memory · Verification</dd>
                </div>
              </dl>
              {modify && (
                <div className="search-input">
                  <input
                    value={edited}
                    onChange={(e) => setEdited(e.target.value)}
                    placeholder="Edit proposed action"
                  />
                  <Button size="sm" onClick={() => setModify(false)}>
                    Save
                  </Button>
                </div>
              )}
              {stage === "plan" && (
                <div className="plan-footer">
                  <Button size="sm" onClick={execute}>
                    <ShieldCheck />
                    Approve & Execute
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setModify(true);
                      setEdited(plan.title);
                    }}
                  >
                    Modify Plan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setStage("rejected");
                      log("Administrator rejected the proposed action");
                      setApprovals((a) =>
                        a.map((x) => (x.title === plan.title ? { ...x, status: "Rejected" } : x)),
                      );
                    }}
                  >
                    Reject
                  </Button>
                </div>
              )}
              {stage === "executing" && (
                <Shimmer>Executing approved action and verifying system health...</Shimmer>
              )}
              {stage === "resolved" && (
                <div className="resolved-box">
                  <h3 className="flex gap-2 items-center">
                    <CheckCircle2 size={18} />
                    Resolved · Simulation complete
                  </h3>
                  <p>
                    Authentication success rate returned to <strong>99.8%</strong> in the simulated
                    environment.
                    <br />
                    The outcome was added to the session activity. No live infrastructure was
                    changed.
                  </p>
                  <Button size="sm" variant="outline" asChild className="mt-3">
                    <Link to="/memory">
                      View organizational memory
                      <ArrowUpRight />
                    </Link>
                  </Button>
                </div>
              )}
              {stage === "rejected" && (
                <p className="text-xs text-muted-foreground mt-4">
                  Plan rejected. No action was taken.
                </p>
              )}
            </div>
          )}
          <div className="command-composer">
            <PromptInput onSubmit={({ text }) => submit(text)}>
              <PromptInputTextarea
                ref={area}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe a task, ask a question, or investigate an issue..."
              />
              <PromptInputFooter>
                <div className="composer-caption">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Attach context"
                    onClick={() =>
                      toast.info("Paste incident details or context into your request.")
                    }
                  >
                    <Paperclip size={14} />
                  </Button>
                  <ShieldCheck size={12} />
                  <span>Approval-first</span>
                  <span className="text-border">|</span>
                  <select
                    aria-label="Planning mode"
                    className="bg-transparent outline-none"
                    value={mode}
                    onChange={(e) => {
                      if (e.target.value === "live" && !user) {
                        toast.info("Sign in to use live AI planning.");
                        return;
                      }
                      setMode(e.target.value === "live" ? "live" : "demo");
                    }}
                  >
                    <option value="demo">Demo workspace</option>
                    <option value="live">Live AI planning</option>
                  </select>
                </div>
                <PromptInputSubmit
                  status={thinking ? "submitted" : "ready"}
                  disabled={thinking || !input.trim()}
                  variant="default"
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
          <div className="suggestion-label">A few things you can ask</div>
          <div className="suggestion-grid">
            {suggestions.map((s) => (
              <Button
                key={s.title}
                variant="outline"
                className="suggestion"
                onClick={() => void submit(s.prompt)}
              >
                <s.icon size={17} />
                <span>
                  <strong>{s.title}</strong>
                  <small>{s.sub}</small>
                </span>
                <ArrowUpRight size={12} className="ml-auto text-muted-foreground" />
              </Button>
            ))}
          </div>
          <div className="trust-caption">
            <ShieldCheck size={12} />
            Your agents always show their plan. You approve the actions that matter.
          </div>
        </div>
        <aside className="workspace-rail">
          <div className="rail-section">
            <div className="section-title">
              <h3>Workspace health</h3>
              <span className="status-dot" />
            </div>
            {["AI orchestration", "Connected tools", "Memory & knowledge"].map((s) => (
              <div className="health-row" key={s}>
                <span>{s}</span>
                <span>{s === "Connected tools" ? "Demo mode" : "Operational"}</span>
              </div>
            ))}
            <div className="health-row">
              <span>Last verified</span>
              <span className="text-muted-foreground">Just now</span>
            </div>
          </div>
          <div className="rail-section">
            <div className="section-title">
              <h3>Active agents</h3>
              <span className="pill">10</span>
            </div>
            {[
              { icon: Bot, name: "Supervisor Agent", sub: "Coordinating operations" },
              { icon: TriangleAlert, name: "Incident Agent", sub: "Monitoring 24 open incidents" },
              { icon: BookOpen, name: "Knowledge Agent", sub: "1,284 articles indexed" },
              { icon: ShieldCheck, name: "Governance Agent", sub: "Reviewing action policies" },
            ].map((a) => (
              <div className="agent-mini" key={a.name}>
                <div className="agent-icon">
                  <a.icon size={14} />
                </div>
                <div>
                  {a.name}
                  <small>{a.sub}</small>
                </div>
                <span className="status-dot" />
              </div>
            ))}
            <Button variant="link" className="action-link" asChild>
              <Link to="/agents">
                View all agents
                <ArrowRight size={12} />
              </Link>
            </Button>
          </div>
          <div className="rail-section">
            <div className="insight">
              <ChartNoAxesCombined size={18} />
              <strong>A pattern worth investigating</strong>
              <p>
                VPN incidents are up <b>34%</b> this week. 72% share an authentication timeout
                pattern.
              </p>
              <Button
                variant="link"
                className="action-link mt-2"
                onClick={() => void submit("Investigate why VPN incidents increased this week.")}
              >
                Investigate with AI
                <ArrowUpRight size={12} />
              </Button>
            </div>
          </div>
          <div className="autonomy-box">
            <ShieldCheck size={16} className="text-primary shrink-0" />
            <div>
              Human-in-the-loop
              <small>
                Level 2 autonomy
                <br />
                Low-risk actions automated.
                <br />
                You stay in control.
              </small>
            </div>
          </div>
        </aside>
      </div>
      <Metrics />
      <div className="lower-grid">
        <section>
          <div className="section-title">
            <h2>Recent agent activity</h2>
            <Button variant="link" className="action-link" asChild>
              <Link to="/activity">
                View activity
                <ArrowUpRight size={12} />
              </Link>
            </Button>
          </div>
          {activity.slice(0, 4).map((a, i) => (
            <div className="activity-item" key={i}>
              <div className="agent-icon">
                <Activity size={13} />
              </div>
              <div>
                <p>{a}</p>
                <small>{i === 0 ? "Supervisor Agent" : "Agent orchestration"}</small>
              </div>
              <time>{i + 1} min ago</time>
            </div>
          ))}
        </section>
        <section>
          <div className="section-title">
            <h2>
              Needs your attention{" "}
              <span className="pill ml-1">
                {approvals.filter((a) => a.status === "Pending").length}
              </span>
            </h2>
            <Button variant="link" className="action-link" asChild>
              <Link to="/approvals">
                View all
                <ArrowUpRight size={12} />
              </Link>
            </Button>
          </div>
          {approvals
            .filter((a) => a.status === "Pending")
            .slice(0, 2)
            .map((a) => (
              <div className="attention-row" key={a.id}>
                <h3>
                  {a.title}
                  <span className={`pill ${a.risk === "High" ? "high" : a.risk}`}>
                    {a.risk} risk
                  </span>
                </h3>
                <p>{a.requestedBy} · Awaiting your approval</p>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/approvals">
                    Review plan
                    <ArrowRight size={12} />
                  </Link>
                </Button>
              </div>
            ))}
        </section>
      </div>
    </main>
  );
}
