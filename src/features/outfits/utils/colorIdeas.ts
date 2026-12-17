import { IDEA_SLOTS, OUTFIT_SLOT_BY_PIECE_TYPE } from '../../../entities/outfit/constants/outfits';
import type { Outfit, OutfitIdea } from '../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { PIECE_COLORS, type PieceColor } from '../../../entities/piece/constants/colors';
import { buildOutfitIdeas, isWearable } from '../../../entities/outfit/utils/combinations';
import { EMPTY_TASTES } from '../../../entities/outfit/constants/tastes';
import type { Tastes } from '../../../entities/outfit/types/tastes';

function isIdeaAnchor(item: WardrobeItem): boolean {
  return IDEA_SLOTS.includes(OUTFIT_SLOT_BY_PIECE_TYPE[item.piece.pieceType]);
}

export function listWearableColors(items: readonly WardrobeItem[]): PieceColor[] {
  const wearableColors = new Set(items.filter(isWearable).map((item) => item.piece.color));
  return PIECE_COLORS.filter((color) => wearableColors.has(color));
}

export function buildColorIdeas(
  color: PieceColor,
  items: readonly WardrobeItem[],
  outfits: readonly Outfit[],
  tastes: Tastes = EMPTY_TASTES,
): OutfitIdea[] {
  const anchors = items.filter(
    (item) => isWearable(item) && isIdeaAnchor(item) && item.piece.color === color,
  );
  const ideas = anchors.flatMap((anchor) => buildOutfitIdeas([anchor], items, outfits, tastes));
  return [...new Map(ideas.map((idea) => [idea.key, idea])).values()];
}
