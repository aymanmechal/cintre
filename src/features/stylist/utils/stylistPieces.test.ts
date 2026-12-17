import { describe, expect, it } from 'vitest';
import { makeWardrobeItem } from '../../../test/factories';
import { PieceColor } from '../../../entities/piece/constants/colors';
import { Season } from '../../../entities/piece/constants/seasons';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { toStylistPieces } from './stylistPieces';

describe('toStylistPieces', () => {
  it('décrit les pièces portables en clair, sans photo ni prix', () => {
    const items = [
      makeWardrobeItem({ id: 1, title: 'Pull', color: PieceColor.Blue, season: Season.Winter }),
      makeWardrobeItem({ id: 2 }, { status: OwnershipStatus.Wanted }),
    ];
    expect(toStylistPieces(items)).toEqual([
      {
        id: 1,
        name: 'Pull',
        type: 'Chemises',
        color: 'Bleu',
        season: 'Hiver',
        brand: 'Norse Projects',
        tags: [],
      },
    ]);
  });
});
