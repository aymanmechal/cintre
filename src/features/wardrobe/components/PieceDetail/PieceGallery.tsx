import { useState } from 'react';
import type { Piece } from '../../../../entities/piece/types/piece';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './PieceGallery.module.css';

interface PieceGalleryProps {
  piece: Piece;
}

interface GalleryPhoto {
  imageUrl: string;
  photoId: string | null;
}

function listPhotos(piece: Piece): GalleryPhoto[] {
  return [
    { imageUrl: piece.thumbnail, photoId: piece.photoId },
    ...piece.extraPhotoIds.map((photoId) => ({ imageUrl: '', photoId })),
  ];
}

export function PieceGallery({ piece }: PieceGalleryProps) {
  const [shownIndex, setShownIndex] = useState(0);
  const photos = listPhotos(piece);
  const shownPhoto = photos[shownIndex] ?? photos[0];

  return (
    <div className={styles.gallery}>
      <div className={styles.main}>
        <PieceImage imageUrl={shownPhoto.imageUrl} photoId={shownPhoto.photoId} />
      </div>
      {photos.length > 1 && (
        <div className={styles.more} role="group" aria-label="Photos">
          {photos.map((photo, index) => (
            <button
              key={photo.photoId ?? photo.imageUrl}
              type="button"
              className={styles.thumb}
              aria-label={`Photo ${index + 1}`}
              aria-current={index === shownIndex}
              onClick={() => setShownIndex(index)}
            >
              <PieceImage imageUrl={photo.imageUrl} photoId={photo.photoId} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
