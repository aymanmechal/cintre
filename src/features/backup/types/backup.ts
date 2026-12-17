import type { WornEntry } from '../../../entities/worn-log/types/wornLog';
import type { Tastes } from '../../../entities/outfit/types/tastes';
import type { Outfit } from '../../../entities/outfit/types/outfit';
import type {
  ArchivedItem,
  TrashedItem,
  WardrobeItem,
} from '../../../entities/piece/types/wardrobe';

export type PhotoDataUrls = Record<string, string>;

export interface Backup {
  version: number;
  exportedOn: string;
  wardrobe: WardrobeItem[];
  trash: TrashedItem[];
  archive: ArchivedItem[];
  outfits: Outfit[];
  wornLog: WornEntry[];
  photos: PhotoDataUrls;
  tastes?: Tastes;
}

export type BackupContent = Omit<Backup, 'version' | 'exportedOn'>;
