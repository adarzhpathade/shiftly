"use client";

import Link from "next/link";
import {
  Avatar,
  BracketHeadline,
  Card,
  Chip,
  MasteryRing,
  StageBadge,
  StreakPill,
  ThemeColor,
  cn,
  type RingTone,
} from "@/components/ui";
import type { ManagerMemberDetailData } from "@/lib/manager";
import type { CategoryKey } from "@/lib/types";

const RING_TONE: Record<CategoryKey, RingTone> = {
  "handling-complaints": "flame",
  "customer-queries": "sky",
  "difficult-customers": "lav-ink",
  "problem-solving": "lime",
};

export function MemberDetailScreen({
  data,
}: {
  data: ManagerMemberDetailData;
}) {
  const { member } = data;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      <ThemeColor color="cream" />

      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/manager?team=${data.teamId}`}
          className="inline-flex min-h-10 items-center gap-1 rounded-pill bg-paper px-4 text-xs font-extrabold text-ink transition-transform duration-300 ease-spring active:scale-95"
        >
          ← Back to {data.teamName}
        </Link>
        <Chip tone={member.inactive ? "peach" : "lime"}>
          {member.inactive
            ? member.daysSinceActive === null
              ? "Not active yet"
              : `${member.daysSinceActive}d since last shift`
            : "Active recently"}
        </Chip>
      </div>

      {/* Member Hero Card */}
      <Card
        tone="lav"
        padding="lg"
        className="mt-5 flex flex-col gap-4 rounded-[26px] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <Avatar name={member.name} avatarKey={member.avatarKey} size="lg" />
          <div>
            <BracketHeadline size="h2">{member.name}</BracketHeadline>
            <p className="mt-1 text-sm font-semibold text-ink/75">
              {member.email} · {data.teamName}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Chip tone="paper">Level {member.level}</Chip>
              <Chip tone="paper">{member.xp} XP</Chip>
              <StreakPill count={member.currentStreak} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-paper/80 px-3 py-2.5">
            <strong className="block text-xl font-extrabold">
              {member.averageScore !== null ? `${member.averageScore}%` : "—"}
            </strong>
            <span className="text-[11px] font-bold text-ink-soft">
              Avg score
            </span>
          </div>
          <div className="rounded-2xl bg-paper/80 px-3 py-2.5">
            <strong className="block text-xl font-extrabold">
              {member.scenariosCompleted}
            </strong>
            <span className="text-[11px] font-bold text-ink-soft">
              Scenarios
            </span>
          </div>
          <div className="rounded-2xl bg-paper/80 px-3 py-2.5">
            <strong className="block text-xl font-extrabold">
              {member.bossWins}
            </strong>
            <span className="text-[11px] font-bold text-ink-soft">
              Boss wins
            </span>
          </div>
        </div>
      </Card>

      {/* Category Mastery */}
      <section aria-label="Category scores" className="mt-6">
        <h2 className="text-xl font-extrabold tracking-tight">
          Category breakdown
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.categoryScores.map((c) => {
            const pct = Math.round((c.completedLevels / c.totalLevels) * 100);
            return (
              <Card
                key={c.categoryKey}
                tone="paper"
                padding="md"
                className="flex flex-col items-center gap-2 rounded-card text-center"
              >
                <MasteryRing
                  value={pct}
                  tone={RING_TONE[c.categoryKey]}
                  size={64}
                  strokeWidth={7}
                  label={`${c.categoryName} completion`}
                >
                  <span className="text-xs font-extrabold">{pct}%</span>
                </MasteryRing>
                <p className="text-sm font-extrabold leading-tight">
                  {c.categoryName}
                </p>
                <span className="text-xs font-semibold text-ink-soft">
                  {c.averageScore !== null
                    ? `${c.averageScore}% avg score`
                    : "Not played yet"}
                </span>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Auto-detected habits */}
        <section aria-label="Member habits">
          <h2 className="text-xl font-extrabold tracking-tight">
            Auto-discovered habits ({data.habits.length})
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {data.habits.length === 0 ? (
              <li className="rounded-card bg-paper p-5 text-sm font-medium text-ink-soft">
                No habits formed yet (needs 3 distinct active days in 14 days).
              </li>
            ) : (
              data.habits.map((h) => (
                <li
                  key={h.key}
                  className="flex items-center justify-between gap-3 rounded-[18px] bg-paper p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{h.title}</p>
                    <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                      Streak: {h.currentStreak} ·{" "}
                      {Math.round(h.consistency * 100)}% 4-wk consistency
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-1.5">
                    <StageBadge stage={h.stage} />
                    <span
                      className={cn(
                        "rounded-pill px-2.5 py-1 text-[11px] font-bold",
                        h.status === "slipping"
                          ? "bg-peach text-ink"
                          : "bg-lime text-ink",
                      )}
                    >
                      {h.status === "slipping" ? "Slipping" : "On track"}
                    </span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* Assignments & Recent Attempts */}
        <section aria-label="Assignments and attempts">
          <h2 className="text-xl font-extrabold tracking-tight">
            Team assignments ({data.assignments.length})
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {data.assignments.length === 0 ? (
              <li className="rounded-card bg-paper p-5 text-sm font-medium text-ink-soft">
                No assignments for this team yet.
              </li>
            ) : (
              data.assignments.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-[18px] bg-paper p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {a.scenarioTitle}
                    </p>
                    <p className="text-xs font-semibold text-ink-soft">
                      {a.categoryName} · Due {a.dueDate}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-pill px-3 py-1 text-xs font-extrabold",
                      a.completed
                        ? "bg-lime text-ink"
                        : a.isOverdue
                          ? "bg-red text-paper"
                          : "bg-muted text-ink",
                    )}
                  >
                    {a.completed
                      ? "Done"
                      : a.isOverdue
                        ? "Overdue"
                        : "Pending"}
                  </span>
                </li>
              ))
            )}
          </ul>

          <h2 className="mt-6 text-xl font-extrabold tracking-tight">
            Recent attempts
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {data.recentAttempts.length === 0 ? (
              <li className="rounded-card bg-paper p-5 text-sm font-medium text-ink-soft">
                No completed scenario attempts yet.
              </li>
            ) : (
              data.recentAttempts.map((att) => (
                <li
                  key={att.id}
                  className="flex items-center justify-between gap-3 rounded-[18px] bg-paper p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {att.scenarioTitle}
                    </p>
                    <p className="text-xs font-semibold text-ink-soft">
                      {att.categoryName} · {att.completedAt}
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-2">
                    <span className="rounded-pill bg-muted px-2.5 py-1 text-xs font-extrabold">
                      {att.stars}★ · {att.score}%
                    </span>
                    <span className="rounded-pill bg-lime px-2.5 py-1 text-xs font-extrabold">
                      +{att.xpEarned} XP
                    </span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
