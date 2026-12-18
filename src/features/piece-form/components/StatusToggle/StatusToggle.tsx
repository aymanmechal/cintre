import { useId } from 'react';
import {
  OWNERSHIP_STATUSES,
  type OwnershipStatus,
} from '../../../../entities/piece/constants/wardrobe';
import { OWNERSHIP_STATUS_CHOICE_LABELS } from '../../constants/pieceForm';
import styles from './StatusToggle.module.css';

interface StatusToggleProps {
  value: OwnershipStatus;
  onChange: (status: OwnershipStatus) => void;
}

export function StatusToggle({ value, onChange }: StatusToggleProps) {
  const labelId = useId();

  return (
    <div className={styles.field}>
      <span className={styles.label} id={labelId}>
        Statut
      </span>
      <div className={styles.choices} role="group" aria-labelledby={labelId}>
        {OWNERSHIP_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className={styles.choice}
            aria-pressed={value === status}
            onClick={() => onChange(status)}
          >
            {OWNERSHIP_STATUS_CHOICE_LABELS[status]}
          </button>
        ))}
      </div>
    </div>
  );
}
