import { useMemo, useSyncExternalStore } from 'react';
import { useWornLog } from '../../../entities/worn-log/context/useWornLog';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import {
  parseStoredTastes,
  readStoredTastesText,
  saveTastes,
  subscribeToTastes,
} from '../../../entities/outfit/utils/tasteStorage';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { CloudContent } from '../types/sync';

export const EMPTY_CONTENT: CloudContent = {
  wardrobe: [],
  trash: [],
  archive: [],
  outfits: [],
  wornLog: [],
  outfitTrash: [],
};

export interface LocalContent {
  content: CloudContent;
  applyCloudContent: (content: CloudContent) => void;
}

export function useLocalContent(): LocalContent {
  const { items, trash, archive, replaceWardrobe } = useWardrobe();
  const { outfits, trash: outfitTrash, replaceOutfits } = useOutfits();
  const { entries, replaceEntries } = useWornLog();
  // Les goûts ne passent pas par un contexte : on suit leurs écritures pour qu'un changement
  // de goût seul lance une synchro, comme une pièce.
  const tastesText = useSyncExternalStore(subscribeToTastes, readStoredTastesText);

  const content = useMemo(
    () => ({
      wardrobe: items,
      trash,
      archive,
      outfits,
      outfitTrash,
      wornLog: entries,
      tastes: parseStoredTastes(tastesText),
    }),
    [items, trash, archive, outfits, outfitTrash, entries, tastesText],
  );

  const applyCloudContent = useMemo(
    () => (cloud: CloudContent) => {
      replaceWardrobe({ items: cloud.wardrobe, trash: cloud.trash, archive: cloud.archive });
      replaceOutfits(cloud.outfits, cloud.outfitTrash);
      replaceEntries(cloud.wornLog);
      if (cloud.tastes) saveTastes(cloud.tastes);
    },
    [replaceWardrobe, replaceOutfits, replaceEntries],
  );

  return { content, applyCloudContent };
}
