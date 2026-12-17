import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';

interface SelectModeButtonProps {
  isSelecting: boolean;
  onToggle: () => void;
}

export function SelectModeButton({ isSelecting, onToggle }: SelectModeButtonProps) {
  return (
    <Button
      variant={isSelecting ? ButtonVariant.Primary : ButtonVariant.Quiet}
      aria-pressed={isSelecting}
      onClick={onToggle}
    >
      {isSelecting ? 'Terminer' : 'Sélectionner'}
    </Button>
  );
}
