import { FolderOpenIcon } from '@phosphor-icons/react';
import type { ChangeEvent } from 'react';
import {
  ButtonSize,
  ButtonVariant,
  buttonClassName,
} from '../../../../shared/ui/Button/buttonStyle';
import styles from './ImportBackupButton.module.css';

interface ImportBackupButtonProps {
  isDisabled: boolean;
  onPick: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function ImportBackupButton({ isDisabled, onPick }: ImportBackupButtonProps) {
  return (
    <label
      className={buttonClassName(ButtonVariant.Soft, ButtonSize.Medium, styles.button)}
      data-disabled={isDisabled}
    >
      <FolderOpenIcon aria-hidden="true" />
      Choisir un fichier
      <input
        className={styles.input}
        type="file"
        accept="application/json,.json"
        data-testid="backup-file"
        disabled={isDisabled}
        onChange={onPick}
      />
    </label>
  );
}
