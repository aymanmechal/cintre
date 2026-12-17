import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { CalendarState } from '../../hooks/useCalendar';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import styles from './MonthNavigation.module.css';

interface MonthNavigationProps {
  calendar: CalendarState;
}

export function MonthNavigation({ calendar }: MonthNavigationProps) {
  return (
    <div className={styles.navigation}>
      <h2 className={styles.title}>{calendar.monthTitle}</h2>
      <div className={styles.buttons}>
        <IconButton
          icon={CaretLeftIcon}
          label="Mois précédent"
          onClick={calendar.goToPreviousMonth}
        />
        <Button variant={ButtonVariant.Quiet} size={ButtonSize.Small} onClick={calendar.goToToday}>
          Aujourd'hui
        </Button>
        <IconButton icon={CaretRightIcon} label="Mois suivant" onClick={calendar.goToNextMonth} />
      </div>
    </div>
  );
}
