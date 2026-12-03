"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Role } from "@/generated/prisma/client";
import { requireRole, type Viewer } from "@/server/auth/session";
import { addMockAssignment, removeMockAssignment } from "./mock";

const CreateAssignmentSchema = z.object({
  teamId: z.string().min(1),
  scenarioId: z.string().min(1),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid due date"),
});

const DeleteAssignmentSchema = z.object({
  assignmentId: z.string().min(1),
});

export type ManagerActionResult =
  | { readonly ok: true; readonly id?: string }
  | { readonly ok: false; readonly error: string };

async function canManageTeam(viewer: Viewer, teamId: string): Promise<boolean> {
  if (viewer.role === Role.ADMIN) return true;
  if (process.env.DATA_SOURCE !== "real") {
    return viewer.teamId === teamId || teamId === "team-support-a";
  }
  const { db } = await import("@/server/db");
  const team = await db.team.findUnique({
    where: { id: teamId },
    select: { id: true, managerId: true },
  });
  if (!team) return false;
  return team.managerId === viewer.id || viewer.teamId === team.id;
}

export async function createAssignmentAction(
  rawInput: z.infer<typeof CreateAssignmentSchema>,
): Promise<ManagerActionResult> {
  try {
    const viewer = await requireRole(Role.MANAGER, Role.ADMIN);
    const parsed = CreateAssignmentSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid assignment",
      };
    }

    const { teamId, scenarioId, dueDate } = parsed.data;
    const allowed = await canManageTeam(viewer, teamId);
    if (!allowed) {
      return { ok: false, error: "You cannot assign scenarios to that team" };
    }

    if (process.env.DATA_SOURCE !== "real") {
      const created = addMockAssignment(teamId, scenarioId, dueDate);
      revalidatePath("/manager");
      return { ok: true, id: created.id };
    }

    const { db } = await import("@/server/db");
    const scenario = await db.scenario.findUnique({
      where: { id: scenarioId },
      select: { id: true },
    });
    if (!scenario) {
      return { ok: false, error: "Scenario not found" };
    }

    const created = await db.assignment.create({
      data: {
        teamId,
        scenarioId,
        dueDate: new Date(`${dueDate}T18:29:59.000Z`),
        assignedById: viewer.id,
      },
      select: { id: true },
    });

    revalidatePath("/manager");
    revalidatePath("/");
    return { ok: true, id: created.id };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to create assignment",
    };
  }
}

export async function deleteAssignmentAction(
  rawInput: z.infer<typeof DeleteAssignmentSchema>,
): Promise<ManagerActionResult> {
  try {
    const viewer = await requireRole(Role.MANAGER, Role.ADMIN);
    const parsed = DeleteAssignmentSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, error: "Invalid assignment id" };
    }

    const { assignmentId } = parsed.data;

    if (process.env.DATA_SOURCE !== "real") {
      const removed = removeMockAssignment(assignmentId);
      if (!removed) return { ok: false, error: "Assignment not found" };
      revalidatePath("/manager");
      return { ok: true };
    }

    const { db } = await import("@/server/db");
    const existing = await db.assignment.findUnique({
      where: { id: assignmentId },
      select: { id: true, teamId: true },
    });
    if (!existing) {
      return { ok: false, error: "Assignment not found" };
    }

    const allowed = await canManageTeam(viewer, existing.teamId);
    if (!allowed) {
      return { ok: false, error: "You cannot delete that assignment" };
    }

    await db.assignment.delete({ where: { id: assignmentId } });
    revalidatePath("/manager");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to remove assignment",
    };
  }
}
