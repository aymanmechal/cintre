export const CLOUD_TABLE = 'user_data';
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
  [SyncStatus.Syncing]: '☁️ Synchronisation en cours…',
  [SyncStatus.Synced]: '☁️ Garde-robe synchronisée',
  [SyncStatus.Failed]:
    '⚠️ Synchro impossible pour le moment, tes données restent sur cet appareil.',
};
