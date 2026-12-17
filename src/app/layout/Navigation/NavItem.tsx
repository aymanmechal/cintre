import type { Icon } from '@phosphor-icons/react';
import { NavLink } from 'react-router';
import { ROUTES } from '../../../shared/routes';
import styles from './NavItem.module.css';

interface NavItemProps {
  to: string;
  label: string;
  shortLabel?: string;
  icon: Icon;
  count?: number;
}

export function NavItem({ to, label, shortLabel, icon: Icon, count }: NavItemProps) {
  return (
    <NavLink className={styles.navItem} to={to} end={to === ROUTES.home}>
      <span className={styles.icon}>
        <Icon aria-hidden="true" />
      </span>
      {shortLabel === undefined ? (
        label
      ) : (
        <>
          <span className={styles.long}>{label}</span>
          <span className={styles.short} aria-hidden="true">
            {shortLabel}
          </span>
        </>
      )}
      {count !== undefined && count > 0 && (
        <span className={styles.count} aria-hidden="true">
          {count}
        </span>
      )}
    </NavLink>
  );
}
