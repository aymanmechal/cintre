import type { Icon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { SHARE_STATUS_MESSAGES, ShareStatus } from '../../constants/sharing';
import { useShareOutfits } from '../../hooks/useShareOutfits';
import type { ShareEntry } from '../../types/sharing';
import styles from './ShareOutfitsButton.module.css';

interface ShareOutfitsButtonProps {
  entries: readonly ShareEntry[];
  icon: Icon;
  label: string;
  accessibleLabel: string;
}

export function ShareOutfitsButton({
  entries,
  icon: ButtonIcon,
  label,
  accessibleLabel,
}: ShareOutfitsButtonProps) {
  const { status, share } = useShareOutfits(entries);

  return (
    <span className={styles.share}>
      <Button
        size={ButtonSize.Small}
        disabled={status === ShareStatus.Sharing}
        aria-label={accessibleLabel}
        onClick={share}
      >
        <ButtonIcon aria-hidden="true" />
        {label}
      </Button>
      <span role="status" className={styles.message}>
        {SHARE_STATUS_MESSAGES[status]}
      </span>
    </span>
  );
}
