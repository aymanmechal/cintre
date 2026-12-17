import { ClockCounterClockwiseIcon } from '@phosphor-icons/react';
import { WardrobeSortOrder } from '../../constants/wardrobeView';
import { formatForgottenMessage } from '../../../../entities/piece/utils/wornDates';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import styles from './ForgottenReminder.module.css';

interface ForgottenReminderProps {
  forgottenCount: number;
  onShowForgotten: (sortOrder: WardrobeSortOrder) => void;
}

export function ForgottenReminder({ forgottenCount, onShowForgotten }: ForgottenReminderProps) {
  return (
    <aside className={styles.reminder}>
      <ClockCounterClockwiseIcon className={styles.icon} aria-hidden="true" />
      <p className={styles.message}>{formatForgottenMessage(forgottenCount)}</p>
      <Button
        variant={ButtonVariant.Quiet}
        size={ButtonSize.Small}
        onClick={() => onShowForgotten(WardrobeSortOrder.LeastRecentlyWorn)}
      >
        Voir les plus oubliées
      </Button>
    </aside>
  );
}
