import { describe, expect, it, vi } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { MAX_SNAPSHOTS, SNAPSHOTS_STORAGE_KEY } from '../constants/snapshots';
import type { CloudContent } from '../types/sync';
import { getSnapshots, keepSnapshot, subscribeToSnapshots } from './snapshotStore';

const CONTENT: CloudContent = {
  wardrobe: [makeWardrobeItem({ id: 1 })],
  trash: [],
  archive: [],
  outfits: [makeOutfit({ id: 'look', pieceIds: [1] })],
  wornLog: [],
};
const NOW = new Date('2025-03-10T08:30:00.000Z');

describe('snapshotStore', () => {
  it('enregistre une copie et la relit après un rechargement', () => {
    keepSnapshot('user-1', CONTENT, NOW);
    expect(getSnapshots()).toHaveLength(1);
    expect(getSnapshots()[0]).toMatchObject({
      userId: 'user-1',
      savedAt: NOW.toISOString(),
      content: CONTENT,
    });
    expect(localStorage.getItem(SNAPSHOTS_STORAGE_KEY)).toContain('"look"');
  });

  it('rend la même liste tant que rien ne change', () => {
    keepSnapshot('user-1', CONTENT, NOW);
    expect(getSnapshots()).toBe(getSnapshots());
  });

  it('prévient les abonnés et s’arrête après désabonnement', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToSnapshots(listener);
    keepSnapshot('user-1', CONTENT, NOW);
    unsubscribe();
    keepSnapshot('user-1', CONTENT, NOW);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getSnapshots()).toHaveLength(2);
  });

  it('ne garde que les copies les plus récentes', () => {
    Array.from({ length: MAX_SNAPSHOTS + 2 }).forEach(() => keepSnapshot('user-1', CONTENT, NOW));
    expect(getSnapshots()).toHaveLength(MAX_SNAPSHOTS);
  });

  it('abandonne les plus anciennes copies quand le stockage est plein', () => {
    keepSnapshot('user-1', CONTENT, NOW);
    const realSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function setItem(
      this: Storage,
      key: string,
      value: string,
    ) {
      if ((JSON.parse(value) as unknown[]).length > 1) throw new Error('quota');
      realSetItem.call(this, key, value);
    });
    keepSnapshot('user-1', { ...CONTENT, outfits: [] }, NOW);
    expect(getSnapshots()).toHaveLength(1);
    expect(getSnapshots()[0].content.outfits).toEqual([]);
  });
});
