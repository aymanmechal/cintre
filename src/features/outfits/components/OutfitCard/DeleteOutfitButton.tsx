import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import { TrashIcon } from '@phosphor-icons/react';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { IconButtonTone } from '../../../../shared/ui/IconButton/iconButtonTone';

interface DeleteOutfitButtonProps {
  outfitId: string;
  outfitName: string;
}

export function DeleteOutfitButton({ outfitId, outfitName }: DeleteOutfitButtonProps) {
  const { deleteOutfit } = useOutfits();

  return (
    <IconButton
      icon={TrashIcon}
      tone={IconButtonTone.Danger}
      label={`Supprimer la tenue ${outfitName}`}
      onClick={() => deleteOutfit(outfitId)}
    />
  );
}
