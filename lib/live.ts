// "Something changed" stamp for live pages. Every successful server action bumps it (guard in
// lib/result.ts); open pages poll /api/live and refresh when it moves (components/live.tsx).
// In-process on purpose: cnc-web is one process and must not need Redis. A restart changes `boot`,
// so open pages refresh once. Worker-side writes are caught by the client's once-a-minute refresh.
type Live = { boot: string; n: number };
const g = globalThis as typeof globalThis & { __cncLive?: Live };
const live = () => (g.__cncLive ??= { boot: Date.now().toString(36), n: 0 });

export const bumpLive = () => { live().n++; };
export const liveStamp = () => `${live().boot}.${live().n}`;
