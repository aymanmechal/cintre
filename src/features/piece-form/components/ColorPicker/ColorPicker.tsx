import {
  PIECE_COLOR_LABELS,
  PIECE_COLOR_SWATCHES,
  PIECE_COLORS,
  type PieceColor,
} from '../../../../entities/piece/constants/colors';
import styles from './ColorPicker.module.css';

const NO_COLOR_LABEL = 'aucune';

interface ColorPickerProps {
  label: string;
  value: PieceColor | null;
  disabledColor?: PieceColor | null;
  onChange: (color: PieceColor | null) => void;
}

export function ColorPicker({ label, value, disabledColor = null, onChange }: ColorPickerProps) {
  function toggleColor(color: PieceColor) {
    onChange(value === color ? null : color);
  }

  return (
    <div className={styles.field} role="group" aria-label={label}>
      <span className={styles.label}>{label}</span>
      <div className={styles.options}>
        {PIECE_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={styles.option}
            aria-label={PIECE_COLOR_LABELS[color]}
            title={PIECE_COLOR_LABELS[color]}
            aria-pressed={value === color}
            disabled={disabledColor === color}
            onClick={() => toggleColor(color)}
          >
            <span
              className={styles.swatch}
              style={{ background: PIECE_COLOR_SWATCHES[color] }}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
      <p className={styles.chosen}>
        Choisie : {value ? PIECE_COLOR_LABELS[value] : NO_COLOR_LABEL}
      </p>
    </div>
  );
}
