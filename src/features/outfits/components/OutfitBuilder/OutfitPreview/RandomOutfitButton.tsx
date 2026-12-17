import { Button } from '../../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../../shared/ui/Button/buttonStyle';
import styles from './RandomOutfitButton.module.css';

interface RandomOutfitButtonProps {
  hasNoIdea: boolean;
  onClick: () => void;
}

export function RandomOutfitButton({ hasNoIdea, onClick }: RandomOutfitButtonProps) {
  return (
    <div className={styles.wrapper}>
      <Button variant={ButtonVariant.Quiet} onClick={onClick}>
        🎲 Tenue aléatoire
      </Button>
      <p className={styles.message} role="status">
        {hasNoIdea && 'Pas assez de pièces disponibles pour une idée.'}
      </p>
    </div>
  );
}
