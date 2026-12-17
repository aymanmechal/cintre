import { SparkleIcon } from '@phosphor-icons/react';
import { buildOutfitIdeasUrl } from '../../../../../shared/routes';
import { ButtonSize } from '../../../../../shared/ui/Button/buttonStyle';
import { ButtonLink } from '../../../../../shared/ui/Button/ButtonLink';
import { formatPieceCount } from '../../../../../entities/outfit/utils/outfits';

interface KeepPiecesLinkProps {
  pieceIds: readonly number[];
}

export function KeepPiecesLink({ pieceIds }: KeepPiecesLinkProps) {
  if (pieceIds.length === 0) return null;

  return (
    <ButtonLink to={buildOutfitIdeasUrl(...pieceIds)} size={ButtonSize.Small}>
      <SparkleIcon aria-hidden="true" />
      Je garde {formatPieceCount(pieceIds.length)} : voir des idées
    </ButtonLink>
  );
}
