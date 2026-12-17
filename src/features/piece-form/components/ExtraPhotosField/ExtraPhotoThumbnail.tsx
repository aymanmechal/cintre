import { StarIcon, XIcon } from '@phosphor-icons/react';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './ExtraPhotosField.module.css';

interface ExtraPhotoThumbnailProps {
  photoId: string;
  position: number;
  onMakeMain: () => void;
  onRemove: () => void;
}

export function ExtraPhotoThumbnail({
  photoId,
  position,
  onMakeMain,
  onRemove,
}: ExtraPhotoThumbnailProps) {
  const makeMainLabel = `Mettre la photo ${position} en principale`;
  const removeLabel = `Retirer la photo ${position}`;

  return (
    <li className={styles.thumbnail}>
      <PieceImage imageUrl="" photoId={photoId} />
      <div className={styles.thumbnailActions}>
        <button
          type="button"
          className={styles.thumbnailButton}
          aria-label={makeMainLabel}
          title={makeMainLabel}
          onClick={onMakeMain}
        >
          <StarIcon aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.thumbnailButton}
          aria-label={removeLabel}
          title={removeLabel}
          onClick={onRemove}
        >
          <XIcon aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
