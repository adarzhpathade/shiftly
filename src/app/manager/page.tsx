import { Suspense } from "react";
import { Role } from "@/generated/prisma/client";
import { ManagerDashboard } from "@/features/manager";
import { requireRole } from "@/server/auth/session";
import {
  createAssignmentAction,
  deleteAssignmentAction,
} from "@/server/manager/actions";
import { loadManagerDashboard } from "@/server/manager/load";
import ManagerLoading from "./loading";

type SearchParams = Promise<{ team?: string | string[] }>;

async function ManagerContent({ searchParams }: { searchParams: SearchParams }) {
  const viewer = await requireRole(Role.MANAGER, Role.ADMIN);
  const sp = await searchParams;
  const team = Array.isArray(sp.team) ? sp.team[0] : sp.team;
  const data = await loadManagerDashboard(viewer, team);

  return (
    <ManagerDashboard
      data={data}
      onCreateAssignment={createAssignmentAction}
      onDeleteAssignment={deleteAssignmentAction}
    />
  );
}

export default function ManagerPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<ManagerLoading />}>
      <ManagerContent searchParams={searchParams} />
    </Suspense>
  );
}
