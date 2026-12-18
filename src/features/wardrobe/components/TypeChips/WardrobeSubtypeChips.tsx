import {
  PIECE_SUBTYPE_LABELS,
  type PieceSubtype,
} from '../../../../entities/piece/constants/subtypes';
import styles from './WardrobeTypeChips.module.css';

interface WardrobeSubtypeChipsProps {
  subtypes: readonly PieceSubtype[];
  selectedSubtypes: readonly PieceSubtype[];
  onToggle: (subtype: PieceSubtype) => void;
  onClear: () => void;
}

export function WardrobeSubtypeChips({
  subtypes,
  selectedSubtypes,
  onToggle,
  onClear,
}: WardrobeSubtypeChipsProps) {
  if (subtypes.length === 0) return null;

  return (
    <div className={`${styles.chips} ${styles.sub}`} role="group" aria-label="Sous-catégorie">
      <button
        type="button"
        className={styles.chip}
        aria-pressed={selectedSubtypes.length === 0}
        onClick={onClear}
      >
        Toutes
      </button>
      {subtypes.map((subtype) => (
        <button
          key={subtype}
          type="button"
          className={styles.chip}
          aria-pressed={selectedSubtypes.includes(subtype)}
          onClick={() => onToggle(subtype)}
        >
          {PIECE_SUBTYPE_LABELS[subtype]}
        </button>
      ))}
    </div>
  );
}
