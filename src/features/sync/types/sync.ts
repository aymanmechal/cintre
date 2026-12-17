import type { BackupContent } from '../../backup/types/backup';

export type CloudContent = Omit<BackupContent, 'photos'>;

export enum SyncTable {
  Pieces = 'pieces',
  Outfits = 'outfits',
  WornEntries = 'worn_entries',
  Settings = 'user_settings',
}

export enum RecordList {
  Active = 'active',
  Trash = 'trash',
  Archive = 'archive',
}

// Un élément de l'app (pièce, tenue, port, réglage), tel qu'il est rangé dans sa ligne.
export interface SyncRecord {
  table: SyncTable;
  id: string;
  list: RecordList;
  data: unknown;
}

export interface ServerRow extends SyncRecord {
  deletedAt: string | null;
  updatedAt: string;
}

// cintre.sync : pour chaque ligne (clé recordKey), l'empreinte de la version en ligne vue
// à la dernière synchro, et l'heure des changements locaux pas encore envoyés.
export interface SyncState {
  userId: string;
  shadow: Record<string, string>;
  pending: Record<string, string>;
  mirror: string | null;
}
