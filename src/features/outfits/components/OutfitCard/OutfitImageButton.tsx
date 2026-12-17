import { ImageIcon } from '@phosphor-icons/react';
import { useOutfitImageExport } from '../../hooks/useOutfitImageExport';
import type { Outfit } from '../../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';

interface OutfitImageButtonProps {
  outfit: Outfit;
  outfitItems: readonly WardrobeItem[];
}

export function OutfitImageButton({ outfit, outfitItems }: OutfitImageButtonProps) {
  const { isExporting, errorMessage, exportImage } = useOutfitImageExport(outfit, outfitItems);

  return (
    <>
      <Button
        size={ButtonSize.Small}
        disabled={isExporting}
        aria-label={`Enregistrer la tenue ${outfit.name} en image`}
        onClick={exportImage}
      >
        <ImageIcon aria-hidden="true" />
        {isExporting ? 'Création…' : 'En image'}
      </Button>
      {errorMessage !== null && <span role="alert">{errorMessage}</span>}
    </>
  );
}
