import { Availability, OwnershipStatus } from '../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../entities/piece/types/wardrobe';
import type { Outfit } from '../entities/outfit/types/outfit';
import { PieceType } from '../entities/piece/constants/categories';
import type { Piece } from '../entities/piece/types/piece';

type ItemOverrides = Partial<Omit<WardrobeItem, 'piece'>>;

export function makePiece(overrides: Partial<Piece> = {}): Piece {
  return {
    id: 1,
    title: 'Chemise en lin',
    brand: 'Norse Projects',
    pieceType: PieceType.Shirts,
    subtype: null,
    price: 100,
    thumbnail: 'https://images.test/piece.png',
    photoId: null,
    extraPhotoIds: [],
    color: null,
    secondaryColor: null,
    season: null,
    size: '',
    material: '',
    boughtOn: null,
    productUrl: '',
    isFavorite: false,
    tags: [],
    ...overrides,
  };
}

export function makeWardrobeItem(
  pieceOverrides: Partial<Piece> = {},
  itemOverrides: ItemOverrides = {},
): WardrobeItem {
  return {
    piece: makePiece(pieceOverrides),
    status: OwnershipStatus.Owned,
    availability: Availability.Available,
    lastWornOn: null,
    ...itemOverrides,
  };
}

export function makeOutfit(overrides: Partial<Outfit> = {}): Outfit {
  return {
    id: 'outfit-1',
    name: 'Tenue test',
    pieceIds: [1, 2],
    note: '',
    score: 0,
    occasion: null,
    ...overrides,
  };
}
