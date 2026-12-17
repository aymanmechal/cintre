import { CaretDownIcon, PaletteIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import {
  PIECE_COLOR_LABELS,
  PIECE_COLOR_SWATCHES,
} from '../../../../entities/piece/constants/colors';
import { buildColorIdeasUrl } from '../../../../shared/routes';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { listWearableColors } from '../../utils/colorIdeas';
import styles from './ColorIdeasPicker.module.css';

export function ColorIdeasPicker() {
  const { items } = useWardrobe();
  const colors = listWearableColors(items);
  if (colors.length === 0) return null;

  return (
    <details className={styles.picker}>
      <summary className={styles.summary}>
        <PaletteIcon aria-hidden="true" />
        Une tenue autour d’une couleur
        <CaretDownIcon className={styles.caret} aria-hidden="true" />
      </summary>
      <ul className={styles.colors}>
        {colors.map((color) => (
          <li key={color}>
            <Link className={styles.color} to={buildColorIdeasUrl(color)}>
              <span
                className={styles.swatch}
                style={{ background: PIECE_COLOR_SWATCHES[color] }}
                aria-hidden="true"
              />
              {PIECE_COLOR_LABELS[color]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
