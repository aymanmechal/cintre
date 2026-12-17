import { CheckIcon, MoonStarsIcon, WarningIcon } from '@phosphor-icons/react';
import {
  AVAILABILITY_LABELS,
  SHOW_AVAILABILITY,
} from '../../../../entities/piece/constants/wardrobe';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import type { CalendarState } from '../../hooks/useCalendar';
import { useTomorrowPlan } from '../../hooks/useTomorrowPlan';
import { formatFullDate } from '../../../../shared/utils/dates';
import styles from './TomorrowCard.module.css';

interface TomorrowCardProps {
  calendar: CalendarState;
}

export function TomorrowCard({ calendar }: TomorrowCardProps) {
  const { tomorrow, plan, isChecked, toggle } = useTomorrowPlan(calendar.today);

  return (
    <section className={styles.card} aria-labelledby="tomorrow-title">
      <header className={styles.header}>
        <MoonStarsIcon className={styles.icon} weight="duotone" aria-hidden="true" />
        <div>
          <h3 id="tomorrow-title" className={styles.title}>
            Préparer demain
          </h3>
          <p className={styles.date}>{formatFullDate(tomorrow)}</p>
        </div>
      </header>
      {plan === null ? (
        <div className={styles.empty}>
          <p>Rien de prévu demain.</p>
          <Button size={ButtonSize.Small} onClick={() => calendar.selectDate(tomorrow)}>
            Choisir une tenue
          </Button>
        </div>
      ) : (
        <>
          <p className={styles.outfit}>{plan.outfitName}</p>
          <ul className={styles.checklist}>
            {plan.items.map((item) => (
              <li key={item.piece.id}>
                <label className={styles.piece}>
                  <span className={styles.box}>
                    <input
                      type="checkbox"
                      className={styles.input}
                      checked={isChecked(item.piece.id)}
                      onChange={() => toggle(item.piece.id)}
                    />
                    <CheckIcon className={styles.check} weight="bold" aria-hidden="true" />
                  </span>
                  <span className={styles.pieceTitle}>{item.piece.title}</span>
                </label>
              </li>
            ))}
          </ul>
          {SHOW_AVAILABILITY &&
            plan.unavailableItems.map((item) => (
              <p key={item.piece.id} className={styles.warning}>
                <WarningIcon className={styles.warningIcon} aria-hidden="true" />
                {item.piece.title} : {AVAILABILITY_LABELS[item.availability]}
              </p>
            ))}
        </>
      )}
    </section>
  );
}
