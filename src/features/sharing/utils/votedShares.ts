import {
  readJsonFromStorage,
  tryWriteJsonToStorage,
  writeJsonToStorage,
} from '../../../shared/utils/storage';
import { VOTED_SHARES_STORAGE_KEY, VOTER_ID_STORAGE_KEY } from '../constants/sharing';

function readVotedShares(): string[] {
  const stored = readJsonFromStorage(VOTED_SHARES_STORAGE_KEY);
  return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
}

export function hasVotedFor(shareId: string): boolean {
  return readVotedShares().includes(shareId);
}

export function rememberVote(shareId: string): void {
  writeJsonToStorage(VOTED_SHARES_STORAGE_KEY, [...readVotedShares(), shareId]);
}

// Identifiant tiré au hasard : la base n'accepte qu'un vote par partage pour chacun.
export function readVoterId(): string {
  const stored = readJsonFromStorage(VOTER_ID_STORAGE_KEY);
  if (typeof stored === 'string') return stored;
  const voterId = crypto.randomUUID();
  tryWriteJsonToStorage(VOTER_ID_STORAGE_KEY, voterId);
  return voterId;
}
