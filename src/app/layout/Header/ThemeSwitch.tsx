import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import { Theme, THEME_SWITCH_LABELS } from '../../../features/theme/constants/theme';
import { useTheme } from '../../../features/theme/context/useTheme';
import styles from './ThemeSwitch.module.css';

export function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const label = THEME_SWITCH_LABELS[theme];
  const Icon = theme === Theme.Light ? MoonIcon : SunIcon;

  return (
    <button
      className={styles.themeSwitch}
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.text} aria-hidden="true">
        {theme === Theme.Light ? 'Sombre' : 'Clair'}
      </span>
    </button>
  );
}
