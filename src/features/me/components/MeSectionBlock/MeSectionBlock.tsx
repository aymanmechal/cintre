import type { ReactNode } from 'react';
import type { MeSectionView } from '../../types/me';
import { MeLinkRow } from '../MeLinkRow/MeLinkRow';
import styles from './MeSectionBlock.module.css';

interface MeSectionBlockProps {
  view: MeSectionView;
  children?: ReactNode;
}

export function MeSectionBlock({ view, children }: MeSectionBlockProps) {
  const titleId = `me-section-${view.section}`;

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {view.title}
      </h2>
      <ul className={styles.list}>
        {view.links.map((link) => (
          <li key={link.to}>
            <MeLinkRow link={link} />
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
