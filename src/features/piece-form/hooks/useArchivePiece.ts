import { useNavigate } from 'react-router';
import { ROUTES } from '../../../shared/routes';
import type { Piece } from '../../../entities/piece/types/piece';
import { type ArchiveReason } from '../../../entities/piece/constants/wardrobe';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';

export function useArchivePiece(piece: Piece): (reason: ArchiveReason) => void {
  const { archivePiece } = useWardrobe();
  const navigate = useNavigate();

  return (reason) => {
    archivePiece(piece.id, reason);
    void navigate(ROUTES.wardrobe);
  };
}
