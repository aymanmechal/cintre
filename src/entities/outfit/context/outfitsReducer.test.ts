import { describe, expect, it } from 'vitest';
import { makeOutfit } from '../../../test/factories';
import type { Outfit } from '../types/outfit';
import { OutfitsActionType, outfitsReducer } from './outfitsReducer';

function stateOf(outfits: Outfit[]) {
  return { outfits, trash: [] };
}

describe('outfitsReducer', () => {
  it('ajoute une nouvelle tenue en premier', () => {
    const existing = makeOutfit({ id: 'a', pieceIds: [1, 2] });
    const created = makeOutfit({ id: 'b', pieceIds: [1, 3] });
    const next = outfitsReducer(stateOf([existing]), {
      type: OutfitsActionType.OutfitCreated,
      outfit: created,
    });
    expect(next.outfits.map((outfit) => outfit.id)).toEqual(['b', 'a']);
  });

  it('refuse une tenue qui a exactement les mêmes pièces', () => {
    const existing = makeOutfit({ id: 'a', pieceIds: [1, 2] });
    const next = outfitsReducer(stateOf([existing]), {
      type: OutfitsActionType.OutfitCreated,
      outfit: makeOutfit({ id: 'b', name: 'Autre nom', pieceIds: [2, 1] }),
    });
    expect(next.outfits.map((outfit) => outfit.id)).toEqual(['a']);
  });

  it('met une tenue supprimée dans la corbeille', () => {
    const deleted = makeOutfit({ id: 'a', pieceIds: [1] });
    const next = outfitsReducer(stateOf([deleted, makeOutfit({ id: 'b', pieceIds: [2] })]), {
      type: OutfitsActionType.OutfitDeleted,
      outfitId: 'a',
      date: '2026-12-17',
    });
    expect(next.outfits.map((outfit) => outfit.id)).toEqual(['b']);
    expect(next.trash).toEqual([{ outfit: deleted, deletedOn: '2026-12-17' }]);
  });

  it('restaure une tenue de la corbeille en tête de liste', () => {
    const trashed = makeOutfit({ id: 'a', pieceIds: [1] });
    const next = outfitsReducer(
      {
        outfits: [makeOutfit({ id: 'b', pieceIds: [2] })],
        trash: [{ outfit: trashed, deletedOn: '2026-12-01' }],
      },
      { type: OutfitsActionType.OutfitRestored, outfitId: 'a' },
    );
    expect(next.outfits.map((outfit) => outfit.id)).toEqual(['a', 'b']);
    expect(next.trash).toEqual([]);
  });

  it('garde la corbeille si le remplacement ne la donne pas', () => {
    const trash = [{ outfit: makeOutfit({ id: 'a' }), deletedOn: '2026-12-01' }];
    const next = outfitsReducer(
      { outfits: [], trash },
      { type: OutfitsActionType.OutfitsReplaced, outfits: [makeOutfit({ id: 'b' })] },
    );
    expect(next.trash).toBe(trash);
  });
});
