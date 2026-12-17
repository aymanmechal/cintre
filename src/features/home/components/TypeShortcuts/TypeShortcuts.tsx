import { Link } from 'react-router';
import { PIECE_TYPE_LABELS } from '../../../../entities/piece/constants/categories';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { buildWardrobeTypeUrl } from '../../../../shared/routes';
import { countOwnedByType } from '../../utils/typeCounts';
import styles from './TypeShortcuts.module.css';

export function TypeShortcuts() {
  const { items } = useWardrobe();
  const typeCounts = countOwnedByType(items);

  if (typeCounts.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="type-shortcuts-title">
      <h2 id="type-shortcuts-title" className={styles.title}>
        Par type
      </h2>
      <ul className={styles.chips}>
        {typeCounts.map(({ pieceType, count }) => (
          <li key={pieceType}>
            <Link className={styles.chip} to={buildWardrobeTypeUrl(pieceType)}>
              {PIECE_TYPE_LABELS[pieceType]}
              <span className={styles.count}>{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
