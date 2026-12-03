/** In-memory tracking for mini-game daily chest claims & plays when DATA_SOURCE=mock. */
const globalStore = globalThis as {
  __shiftlyMockGames?: {
    chestClaims: Set<string>;
    playsByDay: Map<string, number>;
  };
};

function getStore() {
  return (globalStore.__shiftlyMockGames ??= {
    chestClaims: new Set<string>(),
    playsByDay: new Map<string, number>(),
  });
}

export function isMockChestClaimed(userId: string, dateIso: string): boolean {
  return getStore().chestClaims.has(`${userId}:${dateIso}`);
}

export function markMockChestClaimed(userId: string, dateIso: string): void {
  getStore().chestClaims.add(`${userId}:${dateIso}`);
}

export function getMockPlaysToday(userId: string, dateIso: string): number {
  return getStore().playsByDay.get(`${userId}:${dateIso}`) ?? 0;
}

export function incrementMockPlaysToday(userId: string, dateIso: string): void {
  const store = getStore();
  const key = `${userId}:${dateIso}`;
  store.playsByDay.set(key, (store.playsByDay.get(key) ?? 0) + 1);
}

export function resetMockGamesStore(): void {
  const store = getStore();
  store.chestClaims.clear();
  store.playsByDay.clear();
}
