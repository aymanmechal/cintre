import type { Icon } from '@phosphor-icons/react';
import { IconButtonTone } from './iconButtonTone';
import styles from './IconButton.module.css';

interface IconButtonProps {
  icon: Icon;
  label: string;
  onClick: () => void;
  tone?: IconButtonTone;
  isSmall?: boolean;
}

/** Bouton d'icône seule : le libellé sert de nom accessible et d'infobulle. */
export function IconButton({
  icon: Icon,
  label,
  onClick,
  tone = IconButtonTone.Neutral,
  isSmall = false,
}: IconButtonProps) {
  const classNames = [styles.iconButton, styles[tone], isSmall && styles.small]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classNames} type="button" aria-label={label} title={label} onClick={onClick}>
      <Icon aria-hidden="true" />
    </button>
  );
}
