import { useOutfitImageExport } from '../../hooks/useOutfitImageExport';
import type { Outfit } from '../../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';

interface OutfitImageButtonProps {
  outfit: Outfit;
  outfitItems: readonly WardrobeItem[];
  className?: string;
}

export function OutfitImageButton({ outfit, outfitItems, className }: OutfitImageButtonProps) {
  const { isExporting, errorMessage, exportImage } = useOutfitImageExport(outfit, outfitItems);

  return (
    <>
      <Button
        variant={ButtonVariant.Primary}
        className={className}
        disabled={isExporting}
        aria-label={`Enregistrer la tenue ${outfit.name} en image`}
        onClick={exportImage}
      >
        {isExporting ? 'Création…' : 'En image'}
      </Button>
      {errorMessage !== null && <span role="alert">{errorMessage}</span>}
    </>
  );
}
