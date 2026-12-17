import { buildOutfitIdeasUrl } from '../../../../../shared/routes';
import { ButtonVariant } from '../../../../../shared/ui/Button/buttonStyle';
import { ButtonLink } from '../../../../../shared/ui/Button/ButtonLink';
import { formatPieceCount } from '../../../../../entities/outfit/utils/outfits';

interface KeepPiecesLinkProps {
  pieceIds: readonly number[];
}

export function KeepPiecesLink({ pieceIds }: KeepPiecesLinkProps) {
  if (pieceIds.length === 0) return null;

  return (
    <ButtonLink to={buildOutfitIdeasUrl(...pieceIds)} variant={ButtonVariant.Quiet}>
      Je garde {formatPieceCount(pieceIds.length)} : voir des idées
    </ButtonLink>
  );
}
