import {
  CheckCircleIcon,
  CircleNotchIcon,
  ScissorsIcon,
  SparkleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import {
  FAILED_PHOTO_TOOL_STATUSES,
  PHOTO_TOOL_MESSAGES,
  PhotoToolStatus,
} from '../../constants/photoTools';
import { useAuth } from '../../../auth/context/useAuth';
import { usePhotoTools } from '../../hooks/usePhotoTools';
import type { PhotoRecognition } from '../../types/photoRecognition';
import styles from './PhotoTools.module.css';

interface PhotoToolsProps {
  photoId: string | null;
  imageUrl: string;
  onPhotoChange: (photoId: string) => void;
  onRecognized: (recognition: PhotoRecognition) => void;
}

function StatusIcon({ status, isFailed }: { status: PhotoToolStatus; isFailed: boolean }) {
  if (status === PhotoToolStatus.Idle) return null;
  if (isFailed)
    return <WarningCircleIcon className={styles.icon} weight="fill" aria-hidden="true" />;
  if (status === PhotoToolStatus.Recognized) {
    return <CheckCircleIcon className={styles.icon} weight="fill" aria-hidden="true" />;
  }
  return <CircleNotchIcon className={`${styles.icon} ${styles.spin}`} aria-hidden="true" />;
}

export function PhotoTools({ photoId, imageUrl, onPhotoChange, onRecognized }: PhotoToolsProps) {
  const tools = usePhotoTools({ photoId, imageUrl, onPhotoChange, onRecognized });
  const isFailed = FAILED_PHOTO_TOOL_STATUSES.includes(tools.status);
  const tone = isFailed
    ? styles.failed
    : tools.status === PhotoToolStatus.Recognized
      ? styles.done
      : styles.busy;
  const isSignedIn = useAuth().user !== null;

  return (
    <div className={styles.tools}>
      <div className={styles.buttons}>
        {isSignedIn && (
          <Button
            variant={ButtonVariant.Soft}
            size={ButtonSize.Small}
            disabled={tools.isBusy}
            onClick={tools.recognize}
          >
            <SparkleIcon aria-hidden="true" />
            Remplir avec la photo
          </Button>
        )}
        <Button
          variant={ButtonVariant.Soft}
          size={ButtonSize.Small}
          disabled={tools.isBusy}
          onClick={tools.cutout}
        >
          <ScissorsIcon aria-hidden="true" />
          Détourer
        </Button>
      </div>
      <p className={`${styles.message} ${tone}`} role="status">
        <StatusIcon status={tools.status} isFailed={isFailed} />
        {PHOTO_TOOL_MESSAGES[tools.status]}
      </p>
    </div>
  );
}
