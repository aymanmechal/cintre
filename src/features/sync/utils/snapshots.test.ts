import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { MAX_SNAPSHOTS } from '../constants/snapshots';
import type { Snapshot } from '../types/snapshot';
import type { CloudContent } from '../types/sync';
import {
  addSnapshot,
  countMissingRecords,
  formatRecordCounts,
  losesRecords,
  mergeMissingRecords,
  parseSnapshots,
  parseSnapshotsText,
  selectUserSnapshots,
  toStoredSnapshot,
} from './snapshots';

const EMPTY: CloudContent = { wardrobe: [], trash: [], archive: [], outfits: [], wornLog: [] };
const SHIRT = makeWardrobeItem({ id: 1 });
const JEANS = makeWardrobeItem({ id: 2 });
const LOOK = makeOutfit({ id: 'look', pieceIds: [1, 2] });
const ENTRY = { id: 'entry', date: '2025-03-10', outfitId: 'look' };
const FULL: CloudContent = {
  ...EMPTY,
  wardrobe: [SHIRT, JEANS],
  outfits: [LOOK],
  wornLog: [ENTRY],
};

function makeSnapshot(id: string, content: CloudContent = FULL, userId = 'user-1'): Snapshot {
  return { id, userId, savedAt: '2025-03-10T08:30:00.000Z', content };
}

describe('losesRecords', () => {
  it('signale une tenue absente de la version qui arrive', () => {
    expect(losesRecords(FULL, { ...FULL, outfits: [] })).toBe(true);
  });

  it('signale une pièce ou un jour du calendrier absents', () => {
    expect(losesRecords(FULL, { ...FULL, wardrobe: [SHIRT] })).toBe(true);
    expect(losesRecords(FULL, { ...FULL, wornLog: [] })).toBe(true);
  });

  it('ne signale rien quand la version qui arrive contient tout', () => {
    expect(losesRecords(FULL, FULL)).toBe(false);
    expect(losesRecords(EMPTY, FULL)).toBe(false);
  });

  it('ne compte pas comme perdue une pièce partie à la corbeille ou aux archives', () => {
    const trashed = { item: JEANS, deletedOn: '2025-03-10' };
    expect(losesRecords(FULL, { ...FULL, wardrobe: [SHIRT], trash: [trashed] })).toBe(false);
  });
});

describe('countMissingRecords', () => {
  it('compte ce que la copie contient en plus', () => {
    expect(countMissingRecords({ ...EMPTY, wardrobe: [SHIRT] }, FULL)).toEqual({
      pieces: 1,
      outfits: 1,
      wornEntries: 1,
    });
  });

  it('ignore une tenue déjà recréée avec les mêmes pièces', () => {
    const recreated = makeOutfit({ id: 'autre', pieceIds: [2, 1] });
    expect(countMissingRecords({ ...FULL, outfits: [recreated] }, FULL).outfits).toBe(0);
  });
});

describe('mergeMissingRecords', () => {
  it('ajoute ce qui manque sans toucher à ce qui est là', () => {
    const coat = makeWardrobeItem({ id: 3 });
    const current = { ...EMPTY, wardrobe: [SHIRT, coat], tastes: undefined };
    const merged = mergeMissingRecords(current, FULL);
    expect(merged.wardrobe).toEqual([SHIRT, coat, JEANS]);
    expect(merged.outfits).toEqual([LOOK]);
    expect(merged.wornLog).toEqual([ENTRY]);
  });

  it('ne change rien quand tout est déjà là', () => {
    expect(mergeMissingRecords(FULL, FULL)).toEqual(FULL);
  });
});

describe('addSnapshot', () => {
  it('met la plus récente en premier et limite le nombre de copies', () => {
    const many = Array.from({ length: MAX_SNAPSHOTS }, (_, index) => makeSnapshot(`old-${index}`));
    const snapshots = addSnapshot(many, makeSnapshot('new'));
    expect(snapshots).toHaveLength(MAX_SNAPSHOTS);
    expect(snapshots[0].id).toBe('new');
    expect(snapshots.at(-1)?.id).toBe(`old-${MAX_SNAPSHOTS - 2}`);
  });
});

describe('selectUserSnapshots', () => {
  it('ne montre que les copies du compte connecté', () => {
    const mine = makeSnapshot('a');
    const snapshots = [mine, makeSnapshot('b', FULL, 'user-2')];
    expect(selectUserSnapshots(snapshots, 'user-1')).toEqual([mine]);
    expect(selectUserSnapshots(snapshots, null)).toEqual([]);
  });
});

describe('parseSnapshots', () => {
  it('relit une copie enregistrée', () => {
    const stored = JSON.parse(JSON.stringify([toStoredSnapshot(makeSnapshot('a'))]));
    expect(parseSnapshots(stored)).toEqual([makeSnapshot('a')]);
  });

  it('écarte ce qui n’est pas une copie valide', () => {
    expect(
      parseSnapshots([{ id: 'a' }, { id: 'a', savedAt: '2025-03-10' }, null, 'texte']),
    ).toEqual([]);
    expect(parseSnapshots({})).toEqual([]);
    expect(parseSnapshotsText('pas du json')).toEqual([]);
    expect(parseSnapshotsText(null)).toEqual([]);
  });
});

describe('formatRecordCounts', () => {
  it('ne cite que ce qui manque', () => {
    expect(formatRecordCounts({ pieces: 2, outfits: 1, wornEntries: 0 })).toBe('1 tenue, 2 pièces');
    expect(formatRecordCounts({ pieces: 0, outfits: 0, wornEntries: 3 })).toBe(
      '3 jours du calendrier',
    );
  });
});
