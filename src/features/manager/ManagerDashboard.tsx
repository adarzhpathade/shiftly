"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  Avatar,
  BracketHeadline,
  Button,
  Card,
  Chip,
  GameObject,
  StreakPill,
  ThemeColor,
  cn,
  type GameObjectName,
} from "@/components/ui";
import type { ManagerDashboardData } from "@/lib/manager";
import type { ColorToken } from "@/lib/types";
import type { CreateAssignmentFn, DeleteAssignmentFn } from "./types";

const TONE_BG: Record<ColorToken, string> = {
  peach: "bg-peach text-ink",
  sky: "bg-sky text-ink",
  lav: "bg-lav text-ink",
  lime: "bg-lime text-ink",
};

const OBJECT_KEYS: readonly GameObjectName[] = [
  "megaphone",
  "bubble",
  "cloud",
  "puzzle",
];

function asObject(key: string): GameObjectName {
  return (OBJECT_KEYS as readonly string[]).includes(key)
    ? (key as GameObjectName)
    : "target";
}

type RosterFilter = "all" | "attention" | "active";

export interface ManagerDashboardProps {
  data: ManagerDashboardData;
  onCreateAssignment: CreateAssignmentFn;
  onDeleteAssignment: DeleteAssignmentFn;
}

export function ManagerDashboard({
  data,
  onCreateAssignment,
  onDeleteAssignment,
}: ManagerDashboardProps) {
  const [filter, setFilter] = useState<RosterFilter>("all");
  const [search, setSearch] = useState("");
  const [scenarioId, setScenarioId] = useState(
    data.scenarios[0]?.id ?? "",
  );
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 86_400_000);
    return d.toISOString().slice(0, 10);
  });
  const [savingAssign, setSavingAssign] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assignNotice, setAssignNotice] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredMembers = data.members.filter((m) => {
    if (filter === "attention" && !m.inactive && m.slippingHabitsCount === 0) {
      return false;
    }
    if (filter === "active" && m.inactive) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!data.activeTeam.id || !scenarioId || !dueDate) return;
    setSavingAssign(true);
    setAssignError(null);
    setAssignNotice(null);
    const res = await onCreateAssignment({
      teamId: data.activeTeam.id,
      scenarioId,
      dueDate,
    });
    setSavingAssign(false);
    if (!res.ok) {
      setAssignError(res.error);
      return;
    }
    setAssignNotice("Scenario assigned to team.");
  };

  const handleDelete = async (assignmentId: string) => {
    setDeletingId(assignmentId);
    await onDeleteAssignment({ assignmentId });
    setDeletingId(null);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <ThemeColor color="cream" />

      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="lav">
              {data.viewerRole === "admin" ? "Admin view" : "Manager view"}
            </Chip>
            <Chip tone="paper">{data.activeTeam.name}</Chip>
          </div>
          <BracketHeadline size="h1" className="mt-2">
            {"Team [Console]"}
          </BracketHeadline>
          <p className="mt-1 text-sm font-medium text-ink-soft">
            Signed in as {data.viewerName} · Monitor scores, auto-habits, and
            team assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-pill bg-paper px-4 text-xs font-extrabold text-ink transition-transform duration-300 ease-spring active:scale-95"
          >
            ← Employee App
          </Link>
        </div>
      </header>

      {/* Team switcher (for Admins or managers overseeing multiple teams) */}
      {data.teams.length > 1 && (
        <nav
          aria-label="Teams"
          className="mt-5 flex flex-wrap items-center gap-2"
        >
          {data.teams.map((t) => {
            const active = t.id === data.activeTeam.id;
            return (
              <Link
                key={t.id}
                href={`/manager?team=${t.id}`}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-pill px-4 text-xs font-extrabold transition-transform active:scale-95",
                  active ? "bg-ink text-cream" : "bg-paper text-ink",
                )}
              >
                <span>{t.name}</span>
                <span
                  className={cn(
                    "rounded-pill px-2 py-0.5 text-[11px]",
                    active ? "bg-lime text-ink" : "bg-muted text-ink-soft",
                  )}
                >
                  {t.memberCount}
                </span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* KPI Cards */}
      <section
        aria-label="Team overview metrics"
        className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <Card tone="paper" padding="md" className="rounded-card">
          <span className="text-[11px] font-bold tracking-[0.06em] text-ink-soft uppercase">
            Active (last 3d)
          </span>
          <p className="mt-1.5 text-3xl font-extrabold tracking-tight">
            {data.kpis.activeLast3Days}
            <span className="text-lg font-bold text-ink-soft">
              /{data.kpis.memberCount}
            </span>
          </p>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {data.kpis.weeklyTeamXp} weekly team XP
          </p>
        </Card>

        <Card tone="sky" padding="md" className="rounded-card">
          <span className="text-[11px] font-bold tracking-[0.06em] text-ink/70 uppercase">
            Avg scenario score
          </span>
          <p className="mt-1.5 text-3xl font-extrabold tracking-tight">
            {data.kpis.averageScore !== null
              ? `${data.kpis.averageScore}%`
              : "—"}
          </p>
          <p className="mt-1 text-xs font-semibold text-ink/75">
            Across finished scenarios
          </p>
        </Card>

        <Card tone="lime" padding="md" className="rounded-card">
          <span className="text-[11px] font-bold tracking-[0.06em] text-ink/70 uppercase">
            Habit consistency
          </span>
          <p className="mt-1.5 text-3xl font-extrabold tracking-tight">
            {data.kpis.habitConsistencyPct}%
          </p>
          <p className="mt-1 text-xs font-semibold text-ink/75">
            {data.kpis.assignmentCompletionPct}% assignment completion
          </p>
        </Card>

        <Card
          tone={data.kpis.inactiveCount > 0 ? "peach" : "paper"}
          padding="md"
          className="rounded-card"
        >
          <span className="text-[11px] font-bold tracking-[0.06em] text-ink/70 uppercase">
            Inactive (3+ days)
          </span>
          <p className="mt-1.5 text-3xl font-extrabold tracking-tight">
            {data.kpis.inactiveCount}
          </p>
          <p className="mt-1 text-xs font-semibold text-ink/75">
            {data.kpis.inactiveCount > 0
              ? "Members need a check-in"
              : "Everyone active recently"}
          </p>
        </Card>
      </section>

      {/* Weakest Category Insight */}
      {data.weakestCategory && (
        <Card
          tone="ink"
          padding="md"
          className="mt-4 flex flex-col gap-3 rounded-card sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <GameObject
              name={asObject(data.weakestCategory.objectKey)}
              size={48}
              className="flex-none"
            />
            <div>
              <span className="rounded-pill bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                Weakest skill area
              </span>
              <p className="mt-1 text-base font-extrabold text-cream">
                {data.weakestCategory.categoryName} is averaging{" "}
                {data.weakestCategory.averageScore}%
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-lime">
            Tip: Assign a scenario below to lift team mastery
          </span>
        </Card>
      )}

      {/* Main 2-Column Desktop Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Category Performance + Assignments */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <section aria-label="Category performance">
            <h2 className="text-xl font-extrabold tracking-tight">
              Category performance
            </h2>
            <div className="mt-3 flex flex-col gap-2.5">
              {data.categoryMetrics.map((cat) => {
                const pct = cat.averageScore ?? 0;
                const compPct = Math.round(cat.completionRate * 100);
                return (
                  <div
                    key={cat.categoryKey}
                    className={cn(
                      "rounded-[20px] p-3.5",
                      TONE_BG[cat.colorToken],
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <GameObject name={asObject(cat.objectKey)} size={36} />
                        <div>
                          <p className="text-sm font-extrabold">
                            {cat.categoryName}
                          </p>
                          <p className="text-[11.5px] font-semibold text-ink/75">
                            {cat.attemptsCount} attempts · {compPct}% team tried
                          </p>
                        </div>
                      </div>
                      <span className="rounded-pill bg-paper/85 px-3 py-1 text-xs font-extrabold">
                        {cat.averageScore !== null ? `${pct}% avg` : "No data"}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-pill bg-paper/55">
                      <div
                        className="h-full rounded-pill bg-ink transition-[width] duration-700 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-label="Team assignments">
            <h2 className="text-xl font-extrabold tracking-tight">
              Team assignments
            </h2>

            <Card tone="paper" padding="md" className="mt-3 rounded-card">
              <form onSubmit={handleAssign} className="flex flex-col gap-3">
                <p className="text-xs font-extrabold tracking-[0.04em] text-ink-soft uppercase">
                  Assign scenario to {data.activeTeam.name}
                </p>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-ink">
                    Scenario
                    <select
                      value={scenarioId}
                      onChange={(e) => setScenarioId(e.target.value)}
                      className="mt-1 block min-h-11 w-full rounded-xl bg-cream px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-lav-ink"
                    >
                      {data.scenarios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.categoryName} · L{s.level}: {s.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-ink">
                    Due date
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-1 block min-h-11 w-full rounded-xl bg-cream px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-lav-ink"
                    />
                  </label>
                </div>
                {assignError && (
                  <p className="text-xs font-bold text-red">{assignError}</p>
                )}
                {assignNotice && (
                  <p className="text-xs font-bold text-lav-ink">
                    {assignNotice}
                  </p>
                )}
                <Button
                  type="submit"
                  variant="ink"
                  size="md"
                  loading={savingAssign}
                  disabled={!data.activeTeam.id || data.scenarios.length === 0}
                >
                  Assign scenario
                </Button>
              </form>
            </Card>

            <ul className="mt-3 flex flex-col gap-2">
              {data.assignments.length === 0 ? (
                <li className="rounded-[18px] bg-paper p-4 text-center text-sm font-medium text-ink-soft">
                  No assignments yet for this team.
                </li>
              ) : (
                data.assignments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-paper p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-pill bg-muted px-2 py-0.5 text-[11px] font-bold">
                          {a.categoryName}
                        </span>
                        {a.isOverdue && (
                          <span className="rounded-pill bg-red px-2 py-0.5 text-[11px] font-bold text-paper">
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold">
                        {a.scenarioTitle}
                      </p>
                      <p className="text-xs font-semibold text-ink-soft">
                        Due {a.dueDate} · {a.completedCount}/{a.totalMembers}{" "}
                        completed
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === a.id}
                      onClick={() => handleDelete(a.id)}
                      className="rounded-pill bg-muted px-3 py-1.5 text-xs font-extrabold text-ink transition-colors hover:bg-peach disabled:opacity-50"
                    >
                      {deletingId === a.id ? "…" : "Remove"}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>

        {/* Right Column: Team Roster & Member Drill-down */}
        <section aria-label="Team members" className="lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-extrabold tracking-tight">
              Team roster ({filteredMembers.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "All"],
                  ["attention", "Needs nudge"],
                  ["active", "Active"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={cn(
                    "min-h-9 rounded-pill px-3 text-xs font-extrabold transition-colors",
                    filter === key
                      ? "bg-ink text-cream"
                      : "bg-paper text-ink-soft",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member by name or email…"
            aria-label="Search team members"
            className="mt-3 block min-h-11 w-full rounded-pill bg-paper px-4 text-sm font-semibold text-ink placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-lav-ink"
          />

          <ul className="mt-3 flex flex-col gap-2.5">
            {filteredMembers.length === 0 ? (
              <li className="rounded-card bg-paper p-6 text-center text-sm font-medium text-ink-soft">
                No team members match this filter.
              </li>
            ) : (
              filteredMembers.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/manager/members/${m.id}`}
                    className="flex flex-col gap-3 rounded-card bg-paper p-4 transition-transform duration-300 ease-spring hover:bg-cream active:scale-[0.99] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={m.name} avatarKey={m.avatarKey} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-base font-extrabold">
                            {m.name}
                          </span>
                          <span className="rounded-pill bg-muted px-2 py-0.5 text-[11px] font-bold">
                            Lv {m.level}
                          </span>
                          {m.inactive && (
                            <span className="rounded-pill bg-peach px-2 py-0.5 text-[11px] font-extrabold text-ink">
                              {m.daysSinceActive === null
                                ? "Not active yet"
                                : `${m.daysSinceActive}d inactive`}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs font-semibold text-ink-soft">
                          {m.scenariosCompleted} scenarios ·{" "}
                          {m.averageScore !== null
                            ? `${m.averageScore}% avg`
                            : "No score yet"}{" "}
                          · {m.activeHabitsCount} habits
                          {m.slippingHabitsCount > 0
                            ? ` (${m.slippingHabitsCount} slipping)`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StreakPill count={m.currentStreak} />
                      <span className="rounded-pill bg-lime px-3 py-1 text-xs font-extrabold text-ink">
                        {m.xp} XP
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-sm font-extrabold text-ink-soft"
                      >
                        →
                      </span>
                    </div>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
