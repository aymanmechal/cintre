import { describe, expect, it } from 'vitest';
import { PieceType } from '../../../entities/piece/constants/categories';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { makeWardrobeItem } from '../../../test/factories';
import { countOwnedByType } from './typeCounts';

describe('countOwnedByType', () => {
  it('compte les pièces possédées par type, sans les types vides', () => {
    const items = [
      makeWardrobeItem({ id: 1, pieceType: PieceType.Shoes }),
      makeWardrobeItem({ id: 2, pieceType: PieceType.Tops }),
      makeWardrobeItem({ id: 3, pieceType: PieceType.Tops }),
      makeWardrobeItem({ id: 4, pieceType: PieceType.Bags }, { status: OwnershipStatus.Wanted }),
    ];
    expect(countOwnedByType(items)).toEqual([
      { pieceType: PieceType.Tops, count: 2 },
      { pieceType: PieceType.Shoes, count: 1 },
    ]);
  });
});
