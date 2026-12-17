import type { PieceFormLabels } from '../../types/pieceForm';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';

interface PieceFormSubmitButtonProps {
  isSubmitting: boolean;
  labels: PieceFormLabels;
}

export function PieceFormSubmitButton({ isSubmitting, labels }: PieceFormSubmitButtonProps) {
  return (
    <Button type="submit" variant={ButtonVariant.Primary} disabled={isSubmitting}>
      {isSubmitting ? labels.submitting : labels.submit}
    </Button>
  );
}
