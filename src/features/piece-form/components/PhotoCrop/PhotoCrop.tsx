import { CropIcon } from '@phosphor-icons/react';
import { CROP_MAX_MARGIN } from '../../../../shared/photos/constants/crop';
import { toClipPath } from '../../../../shared/photos/utils/cropBox';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { CROP_SIDES, PHOTO_CROP_MESSAGES, PhotoCropStatus } from '../../constants/photoCrop';
import { usePhotoCrop } from '../../hooks/usePhotoCrop';
import styles from './PhotoCrop.module.css';

interface PhotoCropProps {
  photoId: string | null;
  imageUrl: string;
  onCropped: (photoId: string) => void;
}

export function PhotoCrop({ photoId, imageUrl, onCropped }: PhotoCropProps) {
  const crop = usePhotoCrop({ photoId, imageUrl, onCropped });
  const isEditing = crop.status === PhotoCropStatus.Editing;

  if (!crop.isOpen) {
    return (
      <Button variant={ButtonVariant.Soft} size={ButtonSize.Small} onClick={crop.open}>
        <CropIcon aria-hidden="true" />
        Rogner la photo
      </Button>
    );
  }

  return (
    <div className={styles.crop}>
      <p className={styles.message} role="status">
        {PHOTO_CROP_MESSAGES[crop.status]}
      </p>
      {crop.source && (
        <img
          className={styles.preview}
          src={crop.source}
          alt="Aperçu du rognage"
          style={{ clipPath: toClipPath(crop.margins) }}
        />
      )}
      {isEditing && (
        <div className={styles.sliders}>
          {CROP_SIDES.map(({ side, label }) => (
            <label key={side} className={styles.slider}>
              {label}
              <input
                type="range"
                min={0}
                max={CROP_MAX_MARGIN}
                value={crop.margins[side]}
                onChange={(event) => crop.changeMargin(side, Number(event.target.value))}
              />
            </label>
          ))}
        </div>
      )}
      <div className={styles.actions}>
        {isEditing && (
          <Button size={ButtonSize.Small} onClick={crop.apply}>
            Rogner
          </Button>
        )}
        <Button variant={ButtonVariant.Quiet} size={ButtonSize.Small} onClick={crop.close}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
