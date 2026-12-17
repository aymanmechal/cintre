import type { CloudContent } from './sync';

export interface Snapshot {
  id: string;
  userId: string;
  savedAt: string;
  content: CloudContent;
}

export interface RecordCounts {
  pieces: number;
  outfits: number;
  wornEntries: number;
}

export interface RecoverableSnapshot {
  snapshot: Snapshot;
  missing: RecordCounts;
}
