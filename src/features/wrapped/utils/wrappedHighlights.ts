import {
  CalendarCheckIcon,
  MoonStarsIcon,
  PaletteIcon,
  ShoppingBagIcon,
  SneakerIcon,
  StarIcon,
  TShirtIcon,
  type Icon,
} from '@phosphor-icons/react';
import type { Wrapped } from '../types/wrapped';
import { PIECE_COLOR_LABELS, PIECE_COLOR_SWATCHES } from '../../../entities/piece/constants/colors';
import { ROUTES, buildEditPieceUrl } from '../../../shared/routes';
import { formatPrice } from '../../../shared/utils/format';

export interface WrappedHighlight {
  icon: Icon;
  label: string;
  value: string;
  to?: string;
  swatch?: string;
}

const NOTHING = '—';

function formatTimes(count: number): string {
  return count === 1 ? '1 fois' : `${count} fois`;
}

export function buildWrappedHighlights(wrapped: Wrapped): WrappedHighlight[] {
  const { topPair, topClothing, topOutfit, topColor } = wrapped;
  return [
    {
      icon: CalendarCheckIcon,
      label: 'jours avec une tenue notée',
      value: String(wrapped.wornDayCount),
    },
    {
      icon: SneakerIcon,
      label: topPair
        ? `ta paire la plus portée, ${formatTimes(topPair.wearCount)}`
        : 'ta paire la plus portée',
      value: topPair ? topPair.item.piece.title : NOTHING,
      to: topPair ? buildEditPieceUrl(topPair.item.piece.id) : undefined,
    },
    {
      icon: TShirtIcon,
      label: topClothing
        ? `ton vêtement le plus porté, ${formatTimes(topClothing.wearCount)}`
        : 'ton vêtement le plus porté',
      value: topClothing ? topClothing.item.piece.title : NOTHING,
      to: topClothing ? buildEditPieceUrl(topClothing.item.piece.id) : undefined,
    },
    {
      icon: StarIcon,
      label: topOutfit
        ? `ta tenue préférée, portée ${formatTimes(topOutfit.wearCount)}`
        : 'ta tenue préférée',
      value: topOutfit?.outfit.name ?? NOTHING,
      to: topOutfit ? ROUTES.outfits : undefined,
    },
    {
      icon: PaletteIcon,
      label: 'ta couleur la plus portée',
      value: topColor ? PIECE_COLOR_LABELS[topColor] : NOTHING,
      swatch: topColor ? PIECE_COLOR_SWATCHES[topColor] : undefined,
    },
    {
      icon: MoonStarsIcon,
      label: 'pièces pas portées',
      value: String(wrapped.forgottenCount),
      to: wrapped.forgottenCount > 0 ? ROUTES.wardrobe : undefined,
    },
    {
      icon: ShoppingBagIcon,
      label: `achat${wrapped.purchaseCount > 1 ? 's' : ''}, pour un total de ${formatPrice(wrapped.spent)}`,
      value: String(wrapped.purchaseCount),
    },
  ];
}
