import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Command,
  LayoutDashboard,
  TriangleAlert,
  Inbox,
  GitPullRequest,
  Monitor,
  BookOpen,
  Workflow,
  ShieldCheck,
  Bot,
  Activity,
  Brain,
  ChartNoAxesCombined,
  Users,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  PanelLeft,
  Building2,
  Plus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import mark from "@/assets/agentic-mark.png";
import { useITSM } from "./store";
const nav = [
  { label: "AI Command Center", path: "/" as const, icon: Command },
  { label: "Overview", path: "/overview" as const, icon: LayoutDashboard },
  { label: "Incidents", path: "/incidents" as const, icon: TriangleAlert },
  { label: "Service Requests", path: "/service-requests" as const, icon: Inbox },
  { label: "Changes", path: "/changes" as const, icon: GitPullRequest },
  { label: "Assets", path: "/assets" as const, icon: Monitor },
  { label: "Knowledge", path: "/knowledge" as const, icon: BookOpen },
  { label: "Workflows", path: "/workflows" as const, icon: Workflow },
  { label: "Approvals", path: "/approvals" as const, icon: ShieldCheck },
  { label: "Agents", path: "/agents" as const, icon: Bot },
  { label: "Agent Activity", path: "/activity" as const, icon: Activity },
  { label: "Memory", path: "/memory" as const, icon: Brain },
  { label: "Analytics", path: "/analytics" as const, icon: ChartNoAxesCombined },
  { label: "Users", path: "/users" as const, icon: Users },
  { label: "Settings", path: "/settings" as const, icon: Settings },
];
export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { approvals, profileName, user, activity } = useITSM();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [notify, setNotify] = useState(false);
  const [org, setOrg] = useState(false);
  const pending = approvals.filter((a) => a.status === "Pending").length;
  const label =
    nav.find((n) => n.path === pathname)?.label ||
    (pathname.startsWith("/conversations") ? "AI Command Center" : "Workspace");
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <Link to="/" className="brand">
          <img src={mark} alt="" />
          <span>NexusDesk</span>
        </Link>
        <div className="nav-label">Workspace</div>
        <nav>
          {nav.map((n, i) => (
            <div key={n.path}>
              {i === 8 && <div className="nav-label">Intelligence</div>}
              {i === 13 && <div className="nav-label">Administration</div>}
              <Link
                to={n.path}
                onClick={() => setMobile(false)}
                className={`nav-item ${label === n.label ? "active" : ""}`}
              >
                <n.icon />
                <span>{n.label}</span>
                {n.label === "Incidents" && <span className="nav-count">24</span>}
                {n.label === "Approvals" && pending > 0 && (
                  <span className="nav-count">{pending}</span>
                )}
              </Link>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Button variant="ghost" className="org-selector" onClick={() => setOrg(true)}>
            <span className="org-letter">A</span>
            <span>Acme Corporation</span>
            <ChevronDown size={13} className="ml-auto" />
          </Button>
          <div className="user-profile">
            <div className="avatar">
              {profileName
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div>
              {profileName}
              <small>{user ? "Workspace member" : "Platform Admin · Demo"}</small>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto"
              asChild
              title="Account settings"
            >
              <Link to={user ? "/settings" : "/auth"}>
                <Settings size={14} />
              </Link>
            </Button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              title="Open navigation"
              onClick={() => setMobile(!mobile)}
            >
              <PanelLeft />
            </Button>
            <Building2 size={14} />
            <span className="text-muted-foreground">Workspace</span>
            <span className="text-muted-foreground">/</span>
            <span>{label}</span>
          </div>
          <div className="topbar-controls">
            <Button variant="ghost" className="global-search" onClick={() => setSearch(true)}>
              <Search size={14} />
              <span>Search anything...</span>
              <span className="keycap">⌘ K</span>
            </Button>
            <Button variant="outline" size="sm" className="ask-shortcut" asChild>
              <Link to="/">
                <Command size={12} />
                Ask AI<span className="keycap">⌘ J</span>
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="pending-top" asChild>
              <Link to="/approvals">
                <span className="status-dot" />
                {pending} pending
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Notifications"
              className="relative"
              onClick={() => setNotify(true)}
            >
              <Bell size={16} />
              <span className="notification-dot" />
            </Button>
            <Button variant="ghost" size="icon" asChild title="Your account">
              <Link to={user ? "/settings" : "/auth"}>
                <span className="avatar">
                  {profileName
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              </Link>
            </Button>
          </div>
        </header>
        {children}
      </div>
      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Search workspace</DialogTitle>
          </DialogHeader>
          <div className="search-input">
            <Search size={15} />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pages, incidents, agents..."
            />
          </div>
          {nav
            .filter((n) => n.label.toLowerCase().includes(query.toLowerCase()))
            .map((n) => (
              <Button variant="ghost" asChild key={n.path}>
                <Link to={n.path} onClick={() => setSearch(false)}>
                  <n.icon />
                  {n.label}
                  <ArrowUpRight className="ml-auto" />
                </Link>
              </Button>
            ))}
        </DialogContent>
      </Dialog>
      <Dialog open={notify} onOpenChange={setNotify}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
          </DialogHeader>
          {activity.slice(0, 4).map((a, i) => (
            <div className="activity-item" key={i}>
              <Activity size={16} />
              <p>
                {a}
                <br />
                <small>{i + 1} min ago</small>
              </p>
            </div>
          ))}
        </DialogContent>
      </Dialog>
      <Dialog open={org} onOpenChange={setOrg}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Organizations</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Acme Corporation is the demonstration workspace. Sign in for your private organization.
          </p>
          <Button asChild>
            <Link to="/auth" onClick={() => setOrg(false)}>
              Sign in to your organization
            </Link>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
