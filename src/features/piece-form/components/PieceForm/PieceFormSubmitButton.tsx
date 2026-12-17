import type { PieceFormLabels } from '../../types/pieceForm';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';

interface PieceFormSubmitButtonProps {
  isSubmitting: boolean;
  labels: PieceFormLabels;
}

export function PieceFormSubmitButton({ isSubmitting, labels }: PieceFormSubmitButtonProps) {
  const { submitIcon: SubmitIcon } = labels;

  return (
    <Button
      type="submit"
      variant={ButtonVariant.Primary}
      size={ButtonSize.Large}
      disabled={isSubmitting}
    >
      <SubmitIcon weight="bold" aria-hidden="true" />
      {isSubmitting ? labels.submitting : labels.submit}
    </Button>
  );
}
