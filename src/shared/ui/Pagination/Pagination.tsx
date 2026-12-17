import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Button } from '../Button/Button';
import { ButtonVariant } from '../Button/buttonStyle';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pageCount: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function Pagination({ page, pageCount, onPrevious, onNext }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <Button variant={ButtonVariant.Quiet} disabled={page <= 1} onClick={onPrevious}>
        <CaretLeftIcon aria-hidden="true" />
        Précédent
      </Button>
      <p className={styles.position}>
        Page {page} sur {pageCount}
      </p>
      <Button variant={ButtonVariant.Quiet} disabled={page >= pageCount} onClick={onNext}>
        Suivant
        <CaretRightIcon aria-hidden="true" />
      </Button>
    </nav>
  );
}
