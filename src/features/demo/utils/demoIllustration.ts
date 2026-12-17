import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import {
  ILLUSTRATION_COLORS,
  ILLUSTRATION_SHAPES,
  ILLUSTRATION_STROKE,
} from '../constants/demoIllustrations';

export function buildDemoIllustration(pieceType: PieceType, color: PieceColor): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">` +
    `<g fill="${ILLUSTRATION_COLORS[color]}" stroke="${ILLUSTRATION_STROKE}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">` +
    `${ILLUSTRATION_SHAPES[pieceType]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
