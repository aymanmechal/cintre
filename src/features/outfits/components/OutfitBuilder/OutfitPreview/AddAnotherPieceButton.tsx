import { PlusIcon } from '@phosphor-icons/react';
import { Button } from '../../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../../shared/ui/Button/buttonStyle';

interface AddAnotherPieceButtonProps {
  onClick: () => void;
}

export function AddAnotherPieceButton({ onClick }: AddAnotherPieceButtonProps) {
  return (
    <Button variant={ButtonVariant.Quiet} size={ButtonSize.Small} onClick={onClick}>
      <PlusIcon aria-hidden="true" />
      En ajouter un autre
    </Button>
  );
}
