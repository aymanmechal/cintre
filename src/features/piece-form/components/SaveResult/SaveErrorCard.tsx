import { WarningCircleIcon } from '@phosphor-icons/react';
import { useRevealOnMount } from '../../../../shared/hooks/useRevealOnMount';
import styles from './SaveErrorCard.module.css';

interface SaveErrorCardProps {
  message: string;
}

export function SaveErrorCard({ message }: SaveErrorCardProps) {
  const cardRef = useRevealOnMount<HTMLParagraphElement>();

  return (
    <p ref={cardRef} className={styles.card} role="alert">
      <WarningCircleIcon className={styles.icon} weight="fill" aria-hidden="true" />
      {message}
    </p>
  );
}
