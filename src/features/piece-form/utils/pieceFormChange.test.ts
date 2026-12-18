import { describe, expect, it } from 'vitest';
import { PieceType } from '../../../entities/piece/constants/categories';
import { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import { INITIAL_PIECE_FORM_VALUES } from '../constants/pieceForm';
import { changePieceFormValues } from './pieceFormChange';

const EMPTY = { ...INITIAL_PIECE_FORM_VALUES, pieceType: PieceType.Tops };

describe('changePieceFormValues', () => {
  it('devine la sous-catégorie quand le nom change', () => {
    const values = changePieceFormValues(EMPTY, 'title', 'Pull marin');
    expect(values.subtype).toBe(PieceSubtype.Sweater);
    expect(changePieceFormValues(values, 'title', 'Polo marin').subtype).toBe(PieceSubtype.Polo);
    expect(changePieceFormValues(values, 'title', 'Haut marin').subtype).toBeNull();
  });

  it('devine aussi quand le type change', () => {
    const values = changePieceFormValues(EMPTY, 'title', 'Jean brut');
    expect(values.subtype).toBeNull();
    expect(changePieceFormValues(values, 'pieceType', PieceType.Bottoms).subtype).toBe(
      PieceSubtype.Jeans,
    );
  });

  it('garde une sous-catégorie choisie à la main', () => {
    const chosen = { ...EMPTY, title: 'Haut', subtype: PieceSubtype.Sweatshirt };
    expect(changePieceFormValues(chosen, 'title', 'Pull marin').subtype).toBe(
      PieceSubtype.Sweatshirt,
    );
    expect(changePieceFormValues(chosen, 'pieceType', PieceType.Shoes).subtype).toBeNull();
  });
});
