import { CameraIcon, TrashIcon } from '@phosphor-icons/react';
import {
  ButtonSize,
  ButtonVariant,
  buttonClassName,
} from '../../../../shared/ui/Button/buttonStyle';
import { FieldError } from '../../../../shared/ui/Form/FieldError';
import { TextField } from '../../../../shared/ui/Form/TextField';
import { TextFieldType } from '../../../../shared/ui/Form/textFieldType';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { IconButtonTone } from '../../../../shared/ui/IconButton/iconButtonTone';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import { PhotoPickerStatus, usePhotoPicker } from '../../hooks/usePhotoPicker';
import type { PhotoRecognition } from '../../types/photoRecognition';
import { isImageUrl } from '../../utils/pieceFormValidation';
import { PhotoCrop } from '../PhotoCrop/PhotoCrop';
import { PhotoTools } from '../PhotoTools/PhotoTools';
import styles from './PhotoField.module.css';

const PHOTO_ERROR_MESSAGE = 'Impossible de lire cette photo. Essaie avec une autre.';
const PREPARING_LABEL = 'Préparation…';

interface PhotoFieldProps {
  photoId: string | null;
  imageUrl: string;
  imageUrlError?: string;
  onChange: (photoId: string | null) => void;
  onImageUrlChange: (imageUrl: string) => void;
  onRecognized: (recognition: PhotoRecognition) => void;
}

export function PhotoField({
  photoId,
  imageUrl,
  imageUrlError,
  onChange,
  onImageUrlChange,
  onRecognized,
}: PhotoFieldProps) {
  const { status, pickPhoto } = usePhotoPicker(onChange);
  const isProcessing = status === PhotoPickerStatus.Processing;
  const trimmedUrl = imageUrl.trim();
  const shownUrl = isImageUrl(trimmedUrl) ? trimmedUrl : '';
  const isShown = Boolean(photoId) || shownUrl !== '';

  const fileInput = (
    <input
      className={styles.input}
      type="file"
      accept="image/*"
      data-testid="piece-photo"
      disabled={isProcessing}
      onChange={pickPhoto}
    />
  );

  return (
    <div className={styles.field}>
      <span className={styles.label}>Photo</span>
      {isShown ? (
        <div className={styles.pedestal}>
          <PieceImage imageUrl={shownUrl} photoId={photoId} />
        </div>
      ) : (
        <label className={styles.emptyPick} data-disabled={isProcessing}>
          <CameraIcon className={styles.emptyIcon} aria-hidden="true" />
          {isProcessing ? PREPARING_LABEL : 'Prendre ou choisir une photo'}
          {fileInput}
        </label>
      )}
      {status === PhotoPickerStatus.Error && (
        <FieldError id="piece-photo-error" message={PHOTO_ERROR_MESSAGE} />
      )}
      {isShown && (
        <div className={styles.tools}>
          <label
            className={buttonClassName(ButtonVariant.Soft, ButtonSize.Small, styles.pickButton)}
            data-disabled={isProcessing}
          >
            <CameraIcon aria-hidden="true" />
            {isProcessing ? PREPARING_LABEL : 'Changer la photo'}
            {fileInput}
          </label>
          <PhotoCrop
            key={`crop-${photoId ?? trimmedUrl}`}
            photoId={photoId}
            imageUrl={trimmedUrl}
            onCropped={onChange}
          />
          <PhotoTools
            key={`tools-${photoId ?? trimmedUrl}`}
            photoId={photoId}
            imageUrl={trimmedUrl}
            onPhotoChange={(newPhotoId) => {
              onChange(newPhotoId);
              onImageUrlChange('');
            }}
            onRecognized={onRecognized}
          />
          {photoId && (
            <IconButton
              icon={TrashIcon}
              label="Retirer la photo"
              tone={IconButtonTone.Danger}
              isSmall
              onClick={() => onChange(null)}
            />
          )}
        </div>
      )}
      <TextField
        id="piece-image-url"
        label="Ou lien d’une photo"
        type={TextFieldType.Url}
        placeholder="https://…"
        value={imageUrl}
        error={imageUrlError}
        onChange={onImageUrlChange}
      />
    </div>
  );
}
