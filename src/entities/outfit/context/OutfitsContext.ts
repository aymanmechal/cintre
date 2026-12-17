import { createContext } from 'react';
import type { Outfit, TrashedOutfit } from '../types/outfit';

export interface OutfitsActions {
  createOutfit: (outfit: Outfit) => void;
  updateOutfit: (outfit: Outfit) => void;
  deleteOutfit: (outfitId: string) => void;
  restoreOutfit: (outfitId: string) => void;
  emptyOutfitTrash: () => void;
  replaceOutfits: (outfits: Outfit[], trash?: TrashedOutfit[]) => void;
}

export interface OutfitsValue extends OutfitsActions {
  outfits: Outfit[];
  trash: TrashedOutfit[];
}

export const OutfitsContext = createContext<OutfitsValue | null>(null);
