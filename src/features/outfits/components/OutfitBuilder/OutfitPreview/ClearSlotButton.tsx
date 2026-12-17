import { XIcon } from '@phosphor-icons/react';
import { IconButton } from '../../../../../shared/ui/IconButton/IconButton';

interface ClearSlotButtonProps {
  pieceTitle: string;
  onClear: () => void;
}

export function ClearSlotButton({ pieceTitle, onClear }: ClearSlotButtonProps) {
  return <IconButton icon={XIcon} label={`Retirer ${pieceTitle}`} onClick={onClear} isSmall />;
}
