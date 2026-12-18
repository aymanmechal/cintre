import { OwnershipStatus } from '../../../../entities/piece/constants/wardrobe';
import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { ROUTES } from '../../../../shared/routes';
import { countItemsByStatus } from '../../../../entities/piece/utils/wardrobe';
import { StatCard } from './StatCard';
import styles from './HomeStats.module.css';

export function HomeStats() {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();

  if (items.length === 0 && outfits.length === 0) return null;

  return (
    <section className={styles.stats} aria-label="Ta garde-robe en chiffres">
      <StatCard
        value={countItemsByStatus(items, OwnershipStatus.Owned)}
        label="pièces dans ma garde-robe"
        to={ROUTES.wardrobe}
      />
      <StatCard
        value={countItemsByStatus(items, OwnershipStatus.Wanted)}
        label="envies à réaliser"
        to={ROUTES.wardrobe}
      />
      <StatCard value={outfits.length} label="tenues composées" to={ROUTES.outfits} />
    </section>
  );
}
