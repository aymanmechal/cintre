export const CLOUD_TABLE = 'user_data';
export const SYNC_STATE_STORAGE_KEY = 'cintre.sync';
export const ROWS_PAGE_SIZE = 1000;
export const ROWS_PUSH_CHUNK_SIZE = 500;
// Marque du bloc user_data écrit en miroir par la v2 : le déclencheur de reprise l'ignore.
export const MIRROR_SYNC_VERSION = 2;
export const SYNC_DELAY_MS = 1500;
export const CLOUD_PHOTO_BUCKET = 'photos';
export const CLOUD_PHOTO_LIST_LIMIT = 10000;

// Les versions d'avant le 29/10/2026 écartent une pièce sans rangement valide,
// puis renvoient la garde-robe vidée. Une app restée ouverte peut encore tourner.
export const LEGACY_STORAGE_LOCATION = 'armoire';

export enum SyncStatus {
  Off = 'off',
  Syncing = 'syncing',
  Synced = 'synced',
  Failed = 'failed',
}

export const SYNC_STATUS_MESSAGES: Record<SyncStatus, string> = {
  [SyncStatus.Off]: '',
  [SyncStatus.Syncing]: 'Synchronisation en cours…',
  [SyncStatus.Synced]: 'Garde-robe synchronisée',
  [SyncStatus.Failed]: 'Synchro impossible pour le moment, tes données restent sur cet appareil.',
};
