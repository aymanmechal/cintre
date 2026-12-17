import {
  WRAPPED_PERIOD_LABELS,
  WRAPPED_PERIODS,
  type WrappedPeriod,
} from '../../constants/wrapped';
import styles from './WrappedPeriodSwitch.module.css';

interface WrappedPeriodSwitchProps {
  period: WrappedPeriod;
  onChange: (period: WrappedPeriod) => void;
}

export function WrappedPeriodSwitch({ period, onChange }: WrappedPeriodSwitchProps) {
  return (
    <div className={styles.switch} role="group" aria-label="Période">
      {WRAPPED_PERIODS.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.option}
          aria-pressed={option === period}
          onClick={() => onChange(option)}
        >
          {WRAPPED_PERIOD_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
