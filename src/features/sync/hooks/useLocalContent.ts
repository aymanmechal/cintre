import { useMemo } from 'react';
import { useWornLog } from '../../../entities/worn-log/context/useWornLog';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { readStoredTastes, saveTastes } from '../../../entities/outfit/utils/tasteStorage';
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

  const content = useMemo(
    () => ({
      wardrobe: items,
      trash,
      archive,
      outfits,
      outfitTrash,
      wornLog: entries,
      tastes: readStoredTastes(),
    }),
    [items, trash, archive, outfits, outfitTrash, entries],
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
