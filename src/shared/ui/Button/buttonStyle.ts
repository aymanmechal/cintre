import styles from './Button.module.css';

export enum ButtonVariant {
  /** Corail : l'action principale de l'écran, une seule par écran. */
  Primary = 'primary',
  /** Fond teinté discret : les actions secondaires. */
  Soft = 'soft',
  /** Sans fond : actions tertiaires. */
  Quiet = 'quiet',
  /** Framboise douce : suppression. */
  Danger = 'danger',
}

export enum ButtonSize {
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
}

export function buttonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string | undefined,
): string {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');
}
