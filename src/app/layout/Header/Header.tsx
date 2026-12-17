import { AddPieceLink } from './AddPieceLink';
import { Logo } from './Logo';
import { MainNav } from '../Navigation/MainNav';
import { ThemeSwitch } from './ThemeSwitch';
import styles from './Header.module.css';

/** Barre du haut sur téléphone, barre latérale sur ordinateur. */
export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Logo />
        <AddPieceLink />
        <MainNav />
        <ThemeSwitch />
      </div>
    </header>
  );
}
