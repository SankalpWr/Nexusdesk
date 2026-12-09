import { describe, it, expect } from "vitest";
import { agentCanActAlone, riskOf, routeTask } from "@/features/itsm/agent-catalog";
describe("agent governance", () => {
  it("high-risk work never runs autonomously", () => {
    expect(agentCanActAlone("Autonomous (low risk)", "High")).toBe(false);
    expect(agentCanActAlone("Autonomous (low risk)", "Critical")).toBe(false);
  });
  it("only low-risk work runs alone, and only when autonomy allows", () => {
    expect(agentCanActAlone("Autonomous (low risk)", "Low")).toBe(true);
    expect(agentCanActAlone("Approval required", "Low")).toBe(false);
  });
  it("destructive production requests are critical", () => {
    expect(riskOf("delete production database")).toBe("Critical");
  });
  it("every route ends with governance and verification", () => {
    const r = routeTask("VPN is down");
    expect(r).toContain("incident");
    expect(r.slice(-2)).toEqual(["governance", "verification"]);
  });
});
