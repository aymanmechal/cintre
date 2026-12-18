import { PIECE_TYPES } from '../../../entities/piece/constants/categories';
import { toPieceColor } from '../../../entities/piece/utils/colors';
import { toSeason } from '../../../entities/piece/utils/seasons';
import { isRecord } from '../../../shared/utils/isRecord';
import type { PhotoRecognition } from '../types/photoRecognition';
import type { PieceFormValues } from '../types/pieceForm';
import { followSubtype } from './pieceFormChange';

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function parsePhotoRecognition(value: unknown): PhotoRecognition | null {
  if (!isRecord(value)) return null;
  const recognition = {
    title: readText(value.title),
    pieceType: PIECE_TYPES.find((pieceType) => pieceType === value.pieceType) ?? null,
    color: toPieceColor(readText(value.color)),
    season: toSeason(readText(value.season)),
  };
  const hasAnything = Object.values(recognition).some((field) => field !== null && field !== '');
  return hasAnything ? recognition : null;
}

export function toRecognizedValues(
  values: PieceFormValues,
  recognition: PhotoRecognition,
): Partial<PieceFormValues> {
  const color = recognition.color ?? values.color;
  const pieceType = recognition.pieceType ?? values.pieceType;
  const title =
    values.title.trim() === '' && recognition.title ? recognition.title : values.title;
  return {
    title,
    pieceType,
    subtype: followSubtype(values, { pieceType, title }),
    color,
    secondaryColor: values.secondaryColor === color ? null : values.secondaryColor,
    season: recognition.season ?? values.season,
  };
}
