import type { CalendarState } from '../../hooks/useCalendar';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import styles from './MonthNavigation.module.css';

interface MonthNavigationProps {
  calendar: CalendarState;
}

export function MonthNavigation({ calendar }: MonthNavigationProps) {
  return (
    <div className={styles.navigation}>
      <h2 className={styles.title}>{calendar.monthTitle}</h2>
      <div className={styles.buttons}>
        <Button
          variant={ButtonVariant.Quiet}
          aria-label="Mois précédent"
          onClick={calendar.goToPreviousMonth}
        >
          ←
        </Button>
        <Button variant={ButtonVariant.Quiet} onClick={calendar.goToToday}>
          Aujourd'hui
        </Button>
        <Button
          variant={ButtonVariant.Quiet}
          aria-label="Mois suivant"
          onClick={calendar.goToNextMonth}
        >
          →
        </Button>
      </div>
    </div>
  );
}
