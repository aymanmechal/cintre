import { Button } from '../../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../../shared/ui/Button/buttonStyle';

interface AddAnotherPieceButtonProps {
  onClick: () => void;
}

export function AddAnotherPieceButton({ onClick }: AddAnotherPieceButtonProps) {
  return (
    <Button variant={ButtonVariant.Quiet} onClick={onClick}>
      + En ajouter un autre
    </Button>
  );
}
