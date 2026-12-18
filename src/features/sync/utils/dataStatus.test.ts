import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { ArchiveReason, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { LocalDataKind } from '../constants/dataStatus';
import { countLocalData, countPendingChanges, formatStorageSize } from './dataStatus';

describe('countLocalData', () => {
  it('compte chaque liste de l’appareil', () => {
    const wanted = makeWardrobeItem({ id: 2 }, { status: OwnershipStatus.Wanted });
    const counts = countLocalData({
      wardrobe: [makeWardrobeItem({ id: 1 }), wanted, makeWardrobeItem({ id: 3 })],
      archive: [
        { item: makeWardrobeItem({ id: 4 }), reason: ArchiveReason.Sold, archivedOn: '2026-12-01' },
      ],
      trash: [{ item: makeWardrobeItem({ id: 5 }), deletedOn: '2026-12-10' }],
      outfits: [makeOutfit({ id: 'a' }), makeOutfit({ id: 'b' })],
      outfitTrash: [{ outfit: makeOutfit({ id: 'c' }), deletedOn: '2026-12-10' }],
      wornLog: [
        { id: 'e1', date: '2026-12-01', outfitId: 'a' },
        { id: 'e2', date: '2026-12-01', outfitId: 'b' },
        { id: 'e3', date: '2026-12-02', outfitId: 'a' },
      ],
    });

    expect(counts).toEqual({
      [LocalDataKind.Owned]: 2,
      [LocalDataKind.Wanted]: 1,
      [LocalDataKind.Archived]: 1,
      [LocalDataKind.TrashedPieces]: 1,
      [LocalDataKind.Outfits]: 2,
      [LocalDataKind.TrashedOutfits]: 1,
      [LocalDataKind.WornDays]: 2,
    });
  });

  it('compte zéro tenue en corbeille quand la liste manque', () => {
    const counts = countLocalData({
      wardrobe: [],
      trash: [],
      archive: [],
      outfits: [],
      wornLog: [],
    });
    expect(counts[LocalDataKind.TrashedOutfits]).toBe(0);
  });
});

describe('countPendingChanges', () => {
  it('compte les lignes pas encore envoyées', () => {
    const state = { userId: 'u', shadow: {}, pending: { a: 'x', b: 'y' }, mirror: null };
    expect(countPendingChanges(state)).toBe(2);
    expect(countPendingChanges(null)).toBe(0);
  });
});

describe('formatStorageSize', () => {
  const format = (bytes: number) => formatStorageSize(bytes).replace(/\s/g, ' ');

  it('choisit une unité lisible', () => {
    expect(format(300)).toBe('1 ko');
    expect(format(512_000)).toBe('512 ko');
    expect(format(2_345_000)).toBe('2,3 Mo');
    expect(format(48_700_000)).toBe('49 Mo');
    expect(format(1_500_000_000)).toBe('1,5 Go');
  });
});
