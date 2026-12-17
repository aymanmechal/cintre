import { useOutfitIdeas } from '../../hooks/useOutfitIdeas';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { formatAnchorTitles } from '../../../../entities/outfit/utils/outfits';
import { OutfitIdeasView } from './OutfitIdeasView';

interface OutfitIdeasContentProps {
  anchors: readonly WardrobeItem[];
}

export function OutfitIdeasContent({ anchors }: OutfitIdeasContentProps) {
  const ideas = useOutfitIdeas(anchors);
  return <OutfitIdeasView ideas={ideas} subtitle={`Autour de ${formatAnchorTitles(anchors)}`} />;
}
