import { MAX_OUTFITS_SHOWN_PER_DAY } from '../../constants/calendar';
import type { CalendarDay } from '../../types/calendar';
import styles from './CalendarDayCell.module.css';

interface CalendarDayCellProps {
  day: CalendarDay;
  outfitNames: readonly string[];
  isSelected: boolean;
  isToday: boolean;
  isPlanned: boolean;
  onSelect: (isoDate: string) => void;
}

export function CalendarDayCell({
  day,
  outfitNames,
  isSelected,
  isToday,
  isPlanned,
  onSelect,
}: CalendarDayCellProps) {
  const shownNames = outfitNames.slice(0, MAX_OUTFITS_SHOWN_PER_DAY);
  const hiddenCount = outfitNames.length - shownNames.length;

  return (
    <button
      type="button"
      className={styles.cell}
      data-current-month={day.isCurrentMonth}
      data-today={isToday}
      data-planned={isPlanned}
      aria-pressed={isSelected}
      onClick={() => onSelect(day.isoDate)}
    >
      <span className={styles.number}>{day.dayNumber}</span>
      {outfitNames.length > 0 && (
        <span className={styles.dots} aria-hidden="true">
          {shownNames.map((name, index) => (
            <span key={`${name}-${index}`} className={styles.dot} />
          ))}
        </span>
      )}
      {/* Sur téléphone les noms restent lus par les lecteurs d'écran, on n'affiche que des points. */}
      <span className={styles.outfits}>
        {shownNames.map((name, index) => (
          <span key={`${name}-${index}`} className={styles.outfit}>
            {name}
          </span>
        ))}
        {hiddenCount > 0 && <span className={styles.more}>+{hiddenCount}</span>}
      </span>
    </button>
  );
}
