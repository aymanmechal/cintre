import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import { useCalendar } from '../../hooks/useCalendar';
import { CalendarGrid } from '../CalendarGrid/CalendarGrid';
import { CalendarLegend } from '../CalendarGrid/CalendarLegend';
import { DayPanel } from '../DayPanel/DayPanel';
import { TomorrowCard } from '../TomorrowCard/TomorrowCard';
import { MonthNavigation } from '../MonthNavigation/MonthNavigation';
import { NoOutfitsToLog } from '../NoOutfitsToLog/NoOutfitsToLog';
import styles from './CalendarWorkspace.module.css';

export function CalendarWorkspace() {
  const { outfits } = useOutfits();
  const calendar = useCalendar();

  if (outfits.length === 0) return <NoOutfitsToLog />;

  return (
    <div className={styles.workspace}>
      <div className={styles.month}>
        <MonthNavigation calendar={calendar} />
        <CalendarGrid calendar={calendar} />
        <CalendarLegend />
      </div>
      <div className={styles.side}>
        <TomorrowCard calendar={calendar} />
        <DayPanel calendar={calendar} />
      </div>
    </div>
  );
}
