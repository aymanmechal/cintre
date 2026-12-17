import { CaretRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import type { MeLinkView } from '../../types/me';
import styles from './MeLinkRow.module.css';

interface MeLinkRowProps {
  link: MeLinkView;
}

export function MeLinkRow({ link }: MeLinkRowProps) {
  const { icon: Icon } = link;

  return (
    <Link to={link.to} className={styles.row}>
      <span className={styles.icon}>
        <Icon aria-hidden="true" />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>
          {link.label}
          {link.count > 0 && <span className={styles.count}>{link.count}</span>}
          {link.status}
        </span>
        <span className={styles.description}>{link.description}</span>
      </span>
      <CaretRightIcon className={styles.caret} aria-hidden="true" />
    </Link>
  );
}
