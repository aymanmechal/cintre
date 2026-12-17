import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { removeExpiredItems } from '../../piece/utils/trash';
import { OUTFIT_TRASH_STORAGE_KEY, OUTFITS_STORAGE_KEY } from '../constants/outfits';
import type { OutfitsState } from '../types/outfit';
import {
  loadStoredOutfitTrash,
  loadStoredOutfits,
  saveOutfitTrash,
  saveOutfits,
} from '../utils/outfitStorage';
import { createOutfitsActions } from './createOutfitsActions';
import { OutfitsContext } from './OutfitsContext';
import { outfitsReducer } from './outfitsReducer';

interface OutfitsProviderProps {
  children: ReactNode;
}

function loadOutfitsState(today: Date): OutfitsState {
  return {
    outfits: loadStoredOutfits(OUTFITS_STORAGE_KEY),
    trash: removeExpiredItems(loadStoredOutfitTrash(OUTFIT_TRASH_STORAGE_KEY), today),
  };
}

export function OutfitsProvider({ children }: OutfitsProviderProps) {
  const [state, dispatch] = useReducer(outfitsReducer, undefined, () =>
    loadOutfitsState(new Date()),
  );

  useEffect(() => {
    saveOutfits(OUTFITS_STORAGE_KEY, state.outfits);
  }, [state.outfits]);

  useEffect(() => {
    saveOutfitTrash(OUTFIT_TRASH_STORAGE_KEY, state.trash);
  }, [state.trash]);

  const actions = useMemo(() => createOutfitsActions(dispatch), []);
  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);

  return <OutfitsContext value={value}>{children}</OutfitsContext>;
}
