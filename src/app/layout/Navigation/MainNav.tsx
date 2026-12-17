import {
  CalendarBlankIcon,
  CoatHangerIcon,
  HouseIcon,
  TShirtIcon,
  UserCircleIcon,
} from '@phosphor-icons/react';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import { AppFeature } from '../../../shared/constants/features';
import { ROUTES } from '../../../shared/routes';
import { isFeatureVisible } from '../../../shared/utils/featureFlags';
import { NavItem } from './NavItem';
import styles from './MainNav.module.css';

const NAV_ITEMS = [
  { to: ROUTES.home, label: 'Accueil', icon: HouseIcon },
  {
    feature: AppFeature.Wardrobe,
    to: ROUTES.wardrobe,
    label: 'Ma garde-robe',
    shortLabel: 'Garde-robe',
    icon: TShirtIcon,
  },
  {
    feature: AppFeature.Outfits,
    to: ROUTES.outfits,
    label: 'Mes tenues',
    shortLabel: 'Tenues',
    icon: CoatHangerIcon,
  },
  {
    feature: AppFeature.Calendar,
    to: ROUTES.calendar,
    label: 'Calendrier',
    icon: CalendarBlankIcon,
  },
  { feature: AppFeature.Me, to: ROUTES.me, label: 'Moi', icon: UserCircleIcon },
].filter((item) => item.feature === undefined || isFeatureVisible(item.feature));

export function MainNav() {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  const counts: Partial<Record<string, number>> = {
    [ROUTES.wardrobe]: items.filter((item) => item.status === OwnershipStatus.Owned).length,
    [ROUTES.outfits]: outfits.length,
  };

  return (
    <nav className={styles.nav} aria-label="Navigation principale">
      <ul className={styles.navList}>
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavItem
              to={item.to}
              label={item.label}
              shortLabel={item.shortLabel}
              icon={item.icon}
              count={counts[item.to]}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
