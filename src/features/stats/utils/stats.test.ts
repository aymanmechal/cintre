import { describe, expect, it } from 'vitest';
import { makeWardrobeItem } from '../../../test/factories';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { buildWardrobeStats } from './stats';

const JEANS = makeWardrobeItem({ id: 1, price: 80 });
const SHIRT = makeWardrobeItem({ id: 2, price: 20 });
const COAT = makeWardrobeItem({ id: 3, price: 200 });
const WISH = makeWardrobeItem({ id: 4, price: 500 }, { status: OwnershipStatus.Wanted });
const COUNTS = new Map([
  [1, 40],
  [2, 4],
]);

describe('buildWardrobeStats', () => {
  const stats = buildWardrobeStats([JEANS, SHIRT, COAT, WISH], COUNTS);

  it('ignore les envies dans les totaux', () => {
    expect(stats.ownedCount).toBe(3);
    expect(stats.totalSpent).toBe(300);
    expect(stats.totalWears).toBe(44);
    expect(stats.neverWornCount).toBe(1);
  });

  it('calcule le coût moyen par port', () => {
    expect(stats.averageCostPerWear).toBeCloseTo(300 / 44);
  });

  it('classe les plus portées et les plus rentables', () => {
    expect(stats.mostWorn.map((stat) => stat.item.piece.id)).toEqual([1, 2]);
    expect(stats.bestValue.map((stat) => stat.item.piece.id)).toEqual([1, 2]);
  });

  it('écarte les pièces à 0 € des plus rentables', () => {
    const gift = makeWardrobeItem({ id: 5, price: 0 });
    const withGift = buildWardrobeStats([JEANS, SHIRT, gift], new Map([...COUNTS, [5, 10]]));
    expect(withGift.bestValue.map((stat) => stat.item.piece.id)).toEqual([1, 2]);
    expect(withGift.mostWorn.map((stat) => stat.item.piece.id)).toEqual([1, 5, 2]);
  });

  it('met en tête les pièces pas encore rentabilisées', () => {
    expect(stats.toAmortize.map((stat) => stat.item.piece.id)).toEqual([3, 2, 1]);
  });

  it('renvoie un coût moyen nul quand rien n est porté', () => {
    expect(buildWardrobeStats([JEANS], new Map()).averageCostPerWear).toBeNull();
  });
});
