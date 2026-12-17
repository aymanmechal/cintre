import { PencilSimpleIcon, SparkleIcon } from '@phosphor-icons/react';
import { usePieceOutfitStats } from '../../../../entities/outfit/hooks/usePieceOutfitStats';
import { OwnershipStatus } from '../../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { buildEditPieceUrl, buildOutfitIdeasUrl } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FavoriteButton } from '../FavoriteButton/FavoriteButton';
import { PieceBadges } from './PieceBadges';
import { PieceGallery } from './PieceGallery';
import { PieceInfoList } from './PieceInfoList';
import { PieceOutfitList } from './PieceOutfitList';
import { PieceWearCost } from './PieceWearCost';
import styles from './PieceDetail.module.css';

interface PieceDetailProps {
  item: WardrobeItem;
}

export function PieceDetail({ item }: PieceDetailProps) {
  const { piece } = item;
  const { ideaCount } = usePieceOutfitStats(item);

  return (
    <div className={styles.layout}>
      <PieceGallery piece={piece} />
      <div>
        <header>
          {piece.brand && <p className={styles.brand}>{piece.brand}</p>}
          <h1 className={styles.title}>{piece.title}</h1>
          <PieceBadges item={item} />
        </header>
        <div className={styles.actions}>
          {ideaCount > 0 && (
            <ButtonLink variant={ButtonVariant.Primary} to={buildOutfitIdeasUrl(piece.id)}>
              <SparkleIcon aria-hidden="true" />
              Voir les idées
            </ButtonLink>
          )}
          <ButtonLink to={buildEditPieceUrl(piece.id)}>
            <PencilSimpleIcon aria-hidden="true" />
            Modifier
          </ButtonLink>
          <FavoriteButton piece={piece} />
        </div>
        {item.status === OwnershipStatus.Owned && <PieceWearCost piece={piece} />}
        <PieceInfoList item={item} />
        <PieceOutfitList pieceId={piece.id} />
      </div>
    </div>
  );
}
