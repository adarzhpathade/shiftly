import { beforeEach, describe, expect, it, vi } from "vitest";
import { Role } from "@/generated/prisma/client";
import { resetMockAssignments } from "./mock";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockViewer = {
  id: "user-mgr-support-a",
  name: "Aarav Sharma",
  role: Role.MANAGER,
  teamId: "team-support-a",
  avatarKey: "buddy-2",
};

vi.mock("@/server/auth/session", () => ({
  requireRole: vi.fn().mockImplementation(async () => mockViewer),
}));

import { createAssignmentAction, deleteAssignmentAction } from "./actions";
import { loadManagerDashboard, loadManagerMemberDetail } from "./load";

describe("manager dashboard & assignments (mock mode)", () => {
  beforeEach(() => {
    process.env.DATA_SOURCE = "mock";
    resetMockAssignments();
  });

  it("loads team KPIs, categories, members, and assignments for a manager", async () => {
    const data = await loadManagerDashboard(mockViewer);
    expect(data.activeTeam.name).toBe("Support Team A");
    expect(data.members.length).toBe(4);
    expect(data.kpis.inactiveCount).toBe(1);
    expect(data.categoryMetrics.length).toBe(4);
    expect(data.weakestCategory?.categoryKey).toBe("difficult-customers");
  });

  it("loads individual member drill-down detail", async () => {
    const detail = await loadManagerMemberDetail(mockViewer, "u-aarohi");
    expect(detail).not.toBeNull();
    expect(detail?.member.name).toBe("Aarohi Deshmukh");
    expect(detail?.habits.length).toBeGreaterThan(0);
  });

  it("creates and deletes team assignments cleanly", async () => {
    const created = await createAssignmentAction({
      teamId: "team-support-a",
      scenarioId: "sc-ps-1",
      dueDate: "2026-12-10",
    });
    expect(created.ok).toBe(true);

    const afterCreate = await loadManagerDashboard(mockViewer);
    expect(afterCreate.assignments.some((a) => a.scenarioId === "sc-ps-1")).toBe(true);

    if (created.ok && created.id) {
      const deleted = await deleteAssignmentAction({ assignmentId: created.id });
      expect(deleted.ok).toBe(true);
    }
  });

  it("blocks a manager from assigning to another team", async () => {
    const res = await createAssignmentAction({
      teamId: "team-escalations",
      scenarioId: "sc-hc-1",
      dueDate: "2026-12-10",
    });
    expect(res.ok).toBe(false);
  });
});
