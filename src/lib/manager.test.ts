import { describe, expect, it } from "vitest";
import {
  averageOrNull,
  daysSinceIso,
  findWeakestCategory,
  isInactiveMember,
  type ManagerCategoryMetric,
} from "./manager";

describe("manager helpers", () => {
  it("computes days since last active date cleanly", () => {
    expect(daysSinceIso(null, "2026-12-03")).toBeNull();
    expect(daysSinceIso("2026-12-03", "2026-12-03")).toBe(0);
    expect(daysSinceIso("2026-11-30", "2026-12-03")).toBe(3);
    expect(daysSinceIso("2026-12-05", "2026-12-03")).toBe(0);
  });

  it("flags members inactive at >= 3 days or never active", () => {
    expect(isInactiveMember(null)).toBe(true);
    expect(isInactiveMember(0)).toBe(false);
    expect(isInactiveMember(2)).toBe(false);
    expect(isInactiveMember(3)).toBe(true);
    expect(isInactiveMember(7)).toBe(true);
  });

  it("identifies the weakest scored category", () => {
    const metrics: ManagerCategoryMetric[] = [
      {
        categoryKey: "handling-complaints",
        categoryName: "Handling Complaints",
        colorToken: "peach",
        objectKey: "megaphone",
        averageScore: 84,
        attemptsCount: 6,
        completionRate: 0.75,
      },
      {
        categoryKey: "difficult-customers",
        categoryName: "Difficult Customers",
        colorToken: "lav",
        objectKey: "cloud",
        averageScore: 58,
        attemptsCount: 4,
        completionRate: 0.5,
      },
      {
        categoryKey: "problem-solving",
        categoryName: "Problem Solving",
        colorToken: "lime",
        objectKey: "puzzle",
        averageScore: null,
        attemptsCount: 0,
        completionRate: 0,
      },
    ];

    expect(findWeakestCategory(metrics)?.categoryKey).toBe("difficult-customers");
    expect(findWeakestCategory([metrics[2]!])).toBeNull();
  });

  it("averages scores or returns null when empty", () => {
    expect(averageOrNull([])).toBeNull();
    expect(averageOrNull([80, 90, 85])).toBe(85);
  });
});
