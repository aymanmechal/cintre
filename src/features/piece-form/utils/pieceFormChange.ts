import { guessPieceSubtype } from '../../../entities/piece/utils/subtypeGuess';
import { toPieceSubtype } from '../../../entities/piece/utils/subtypes';
import type { PieceFormValues } from '../types/pieceForm';

// La sous-catégorie suit le nom et le type tant qu'elle est vide ou devinée. Une sous-catégorie
// choisie à la main reste, sauf si elle ne va plus avec le type.
export function followSubtype(
  previous: PieceFormValues,
  next: Pick<PieceFormValues, 'pieceType' | 'title'>,
) {
  const wasGuessed =
    previous.subtype === null ||
    previous.subtype === guessPieceSubtype(previous.pieceType, previous.title);
  return wasGuessed
    ? guessPieceSubtype(next.pieceType, next.title)
    : toPieceSubtype(next.pieceType, previous.subtype);
}

export function changePieceFormValues<Field extends keyof PieceFormValues>(
  values: PieceFormValues,
  field: Field,
  value: PieceFormValues[Field],
): PieceFormValues {
  const next = { ...values, [field]: value };
  if (field !== 'title' && field !== 'pieceType') return next;
  return { ...next, subtype: followSubtype(values, next) };
}
