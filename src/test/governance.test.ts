import { describe, it, expect } from "vitest";
import { requiresApproval, proposedPlan } from "@/features/itsm/data";
describe("Approval policies", () => {
  it("high risk always requires approval at every autonomy level", () => {
    for (const level of [1, 2, 3]) expect(requiresApproval("High", level)).toBe(true);
  });
  it("critical risk always requires approval at every autonomy level", () => {
    for (const level of [1, 2, 3]) expect(requiresApproval("Critical", level)).toBe(true);
  });
  it("level 1 only recommends, including low-risk actions", () =>
    expect(requiresApproval("Low", 1)).toBe(true));
  it("level 2 permits low risk but requires medium approval", () => {
    expect(requiresApproval("Low", 2)).toBe(false);
    expect(requiresApproval("Medium", 2)).toBe(true);
  });
  it("level 3 permits medium risk under policy controls", () =>
    expect(requiresApproval("Medium", 3)).toBe(false));
  it("VPN remediation is high risk with 91 percent confidence", () => {
    const p = proposedPlan("Investigate the VPN outage and fix it.");
    expect(p.risk).toBe("High");
    expect(p.confidence).toBe(91);
  });
});
