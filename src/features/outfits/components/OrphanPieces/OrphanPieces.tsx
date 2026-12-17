import { CaretDownIcon, SparkleIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import { selectOrphanItems } from '../../../../entities/outfit/utils/combinations';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { buildOutfitIdeasUrl } from '../../../../shared/routes';
import styles from './OrphanPieces.module.css';

export function OrphanPieces() {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  const orphanItems = selectOrphanItems(items, outfits);

  if (orphanItems.length === 0) return null;

  return (
    <details className={styles.details}>
      <summary className={styles.summary}>
        Pièces sans tenue ({orphanItems.length})
        <CaretDownIcon className={styles.caret} aria-hidden="true" />
      </summary>
      <p className={styles.message}>Elles ne sont dans aucune tenue. Trouve-leur une idée !</p>
      <ul className={styles.list}>
        {orphanItems.map((item) => (
          <li key={item.piece.id}>
            <Link className={styles.link} to={buildOutfitIdeasUrl(item.piece.id)}>
              <SparkleIcon aria-hidden="true" />
              {item.piece.title}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
