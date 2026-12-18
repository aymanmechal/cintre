import type { SelectOption } from '../../../shared/ui/Form/selectOption';
import { PIECE_TYPE_LABELS, type PieceType } from '../constants/categories';
import {
  PIECE_SUBTYPE_LABELS,
  PIECE_SUBTYPES_BY_TYPE,
  type PieceSubtype,
} from '../constants/subtypes';

export const NO_SUBTYPE = '';

export function toPieceSubtype(pieceType: PieceType, value: unknown): PieceSubtype | null {
  return PIECE_SUBTYPES_BY_TYPE[pieceType].find((subtype) => subtype === value) ?? null;
}

export function listSubtypeOptions(pieceType: PieceType): SelectOption[] {
  return [
    { value: NO_SUBTYPE, label: 'Pas précisée' },
    ...PIECE_SUBTYPES_BY_TYPE[pieceType].map((subtype) => ({
      value: subtype,
      label: PIECE_SUBTYPE_LABELS[subtype],
    })),
  ];
}

export function formatPieceKind(pieceType: PieceType, subtype: PieceSubtype | null): string {
  return subtype === null ? PIECE_TYPE_LABELS[pieceType] : PIECE_SUBTYPE_LABELS[subtype];
}
