import { useToday } from '../../../shared/hooks/useToday';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { ArchivedItem } from '../../../entities/piece/types/wardrobe';

export interface ArchiveState {
  archive: ArchivedItem[];
  today: Date;
  unarchivePiece: (pieceId: number) => void;
}

export function useArchive(): ArchiveState {
  const { archive, unarchivePiece } = useWardrobe();
  const today = useToday();

  return { archive, today, unarchivePiece };
}
