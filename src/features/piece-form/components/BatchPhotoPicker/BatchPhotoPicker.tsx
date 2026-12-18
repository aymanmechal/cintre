import { ImagesIcon, PlusIcon } from '@phosphor-icons/react';
import type { ChangeEvent } from 'react';
import {
  ButtonSize,
  ButtonVariant,
  buttonClassName,
} from '../../../../shared/ui/Button/buttonStyle';
import { MAX_BATCH_PHOTOS } from '../../constants/batchImport';
import styles from './BatchPhotoPicker.module.css';

interface BatchPhotoPickerProps {
  isFirstPick: boolean;
  isDisabled: boolean;
  onPick: (files: File[]) => void;
}

export function BatchPhotoPicker({ isFirstPick, isDisabled, onPick }: BatchPhotoPickerProps) {
  function pickPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length > 0) onPick(files);
  }

  const input = (
    <input
      className={styles.input}
      type="file"
      accept="image/*"
      multiple
      data-testid="batch-photos"
      disabled={isDisabled}
      onChange={pickPhotos}
    />
  );

  if (!isFirstPick) {
    return (
      <label
        className={buttonClassName(ButtonVariant.Soft, ButtonSize.Medium, styles.more)}
        data-disabled={isDisabled}
      >
        <PlusIcon aria-hidden="true" />
        Ajouter d’autres photos
        {input}
      </label>
    );
  }

  return (
    <label className={styles.zone} data-disabled={isDisabled}>
      <ImagesIcon className={styles.icon} aria-hidden="true" />
      <span className={styles.title}>Choisir des photos</span>
      <span className={styles.hint}>
        Une pièce par photo, {MAX_BATCH_PHOTOS} au plus. Prends-les ou choisis-les dans ta galerie.
      </span>
      {input}
    </label>
  );
}
