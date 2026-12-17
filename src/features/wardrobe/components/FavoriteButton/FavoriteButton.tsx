import { forwardRef } from 'react';
import { HeartIcon, type Icon } from '@phosphor-icons/react';
import type { Piece } from '../../../../entities/piece/types/piece';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { useWardrobeItem } from '../../../../entities/piece/hooks/useWardrobeItem';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import styles from './FavoriteButton.module.css';

const FilledHeartIcon: Icon = forwardRef(function FilledHeartIcon(props, ref) {
  return <HeartIcon ref={ref} weight="fill" {...props} />;
});

interface FavoriteButtonProps {
  piece: Piece;
  isSmall?: boolean;
}

export function FavoriteButton({ piece, isSmall = false }: FavoriteButtonProps) {
  const { updateItem } = useWardrobe();
  const item = useWardrobeItem(piece.id);
  if (!item) return null;

  const label = piece.isFavorite
    ? `Retirer ${piece.title} des favoris`
    : `Ajouter ${piece.title} aux favoris`;

  return (
    <span className={styles.favorite} data-favorite={piece.isFavorite}>
      <IconButton
        icon={piece.isFavorite ? FilledHeartIcon : HeartIcon}
        label={label}
        isSmall={isSmall}
        onClick={() => updateItem({ ...item, piece: { ...piece, isFavorite: !piece.isFavorite } })}
      />
    </span>
  );
}
