import type { ReactNode } from 'react';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import { ME_LINKS, ME_SECTIONS, ME_SECTION_TITLES, MeCounter } from '../constants/meLinks';
import type { MeSectionView } from '../types/me';
import { selectVisibleMeLinks } from '../utils/meLinks';

export function useMeSections(accountStatus: ReactNode): readonly MeSectionView[] {
  const { trash, archive } = useWardrobe();
  const { trash: outfitTrash } = useOutfits();
  const counts: Record<MeCounter, number> = {
    [MeCounter.Archive]: archive.length,
    [MeCounter.Trash]: trash.length + outfitTrash.length,
  };

  return ME_SECTIONS.map((section) => ({
    section,
    title: ME_SECTION_TITLES[section],
    links: selectVisibleMeLinks(ME_LINKS, section).map((link) => ({
      ...link,
      count: link.counter ? counts[link.counter] : 0,
      status: link.showsAccountStatus ? accountStatus : null,
    })),
  }));
}
