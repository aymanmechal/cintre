import { ShuffleIcon } from '@phosphor-icons/react';
import { Button } from '../../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../../shared/ui/Button/buttonStyle';
import styles from './RandomOutfitButton.module.css';

interface RandomOutfitButtonProps {
  hasNoIdea: boolean;
  onClick: () => void;
}

export function RandomOutfitButton({ hasNoIdea, onClick }: RandomOutfitButtonProps) {
  return (
    <>
      <Button size={ButtonSize.Small} onClick={onClick}>
        <ShuffleIcon aria-hidden="true" />
        Tenue aléatoire
      </Button>
      <p className={styles.message} role="status">
        {hasNoIdea && 'Pas assez de pièces disponibles pour une idée.'}
      </p>
    </>
  );
}
