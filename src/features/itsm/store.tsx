import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { initialIncidents, type Incident } from "./data";
import type { User } from "@supabase/supabase-js";
export type Approval = {
  id: string;
  title: string;
  risk: string;
  status: string;
  requestedBy: string;
};
type State = {
  incidents: Incident[];
  setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  approvals: Approval[];
  setApprovals: React.Dispatch<React.SetStateAction<Approval[]>>;
  activity: string[];
  log: (text: string) => void;
  user: User | null;
  profileName: string;
  mode: "demo" | "live";
  setMode: (mode: "demo" | "live") => void;
};
const Context = createContext<State | null>(null);
export function ITSMProvider({ children }: { children: ReactNode }) {
  const [incidents, setIncidents] = useState(initialIncidents);
  const [approvals, setApprovals] = useState<Approval[]>([
    {
      id: "APR-024",
      title: "Restart Authentication Gateway",
      risk: "High",
      status: "Pending",
      requestedBy: "Incident Agent",
    },
    {
      id: "APR-023",
      title: "Provision laptops for 4 new employees",
      risk: "Medium",
      status: "Pending",
      requestedBy: "Asset Agent",
    },
    {
      id: "APR-022",
      title: "Deploy customer portal v2.4",
      risk: "High",
      status: "Pending",
      requestedBy: "Change Management Agent",
    },
  ]);
  const [activity, setActivity] = useState([
    "Supervisor Agent received VPN investigation request",
    "Incident Agent searched 1,284 historical incidents",
    "Knowledge Agent retrieved 6 relevant articles",
    "Governance Agent flagged gateway restart as high risk",
  ]);
  const [user, setUser] = useState<User | null>(null);
  const [profileName, setProfileName] = useState("Alex Morgan");
  const [mode, setMode] = useState<"demo" | "live">("demo");
  useEffect(() => {
    // Without Supabase config the app stays on public demo data instead of crashing.
    if (!import.meta.env["VITE_SUPABASE_URL"] || !import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"])
      return;
    const update = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("id", data.user.id)
          .single();
        setProfileName(profile?.display_name || data.user.email?.split("@")[0] || "Member");
      }
    };
    void update();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) void update();
    });
    return () => subscription.unsubscribe();
  }, []);
  return (
    <Context.Provider
      value={{
        incidents,
        setIncidents,
        approvals,
        setApprovals,
        activity,
        log: (text) => setActivity((a) => [text, ...a]),
        user,
        profileName,
        mode,
        setMode,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useITSM() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing ITSM provider");
  return value;
}
