import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { RecordList, SyncTable } from '../types/sync';
import { PieceType } from '../../../entities/piece/constants/categories';
import { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import {
  contentToRecords,
  fingerprint,
  readRecord,
  recordFingerprint,
  recordsToContent,
} from './syncRecords';

const SHIRT = makeWardrobeItem({ id: 1 });
const CONTENT = {
  wardrobe: [SHIRT],
  trash: [{ item: makeWardrobeItem({ id: 2 }), deletedOn: '2026-12-01' }],
  archive: [],
  outfits: [makeOutfit({ id: 'look' })],
  outfitTrash: [{ outfit: makeOutfit({ id: 'old' }), deletedOn: '2026-12-02' }],
  wornLog: [{ id: 'w1', date: '2026-12-03', outfitId: 'look' }],
  tastes: { liked: [], disliked: ['1-2'] },
};

describe('syncRecords', () => {
  it('fait une ligne par élément et retrouve le même contenu', () => {
    const records = contentToRecords(CONTENT);

    expect(records.map(({ table, id, list }) => `${table}:${id}:${list}`)).toEqual([
      'pieces:1:active',
      'pieces:2:trash',
      'outfits:look:active',
      'outfits:old:trash',
      'worn_entries:w1:active',
      'user_settings:tastes:active',
    ]);
    expect(recordsToContent(records)).toEqual(CONTENT);
  });

  it('garde le premier élément pour un identifiant en double', () => {
    const records = contentToRecords({
      ...CONTENT,
      trash: [{ item: SHIRT, deletedOn: '2026-12-01' }],
    });

    expect(records.filter((record) => record.id === '1')).toEqual([
      expect.objectContaining({ list: 'active', data: SHIRT }),
    ]);
  });

  it('lit une ligne migrée d’un vieux bloc : rangement et champs manquants', () => {
    const record = readRecord({
      table: SyncTable.Pieces,
      id: '7',
      list: RecordList.Active,
      data: { piece: { id: 7, title: 'Veste' }, location: 'armoire' },
    });

    expect(record).toMatchObject({
      id: '7',
      data: { piece: { id: 7, title: 'Veste', tags: [] }, status: 'owned', lastWornOn: null },
    });
    expect(record?.data).not.toHaveProperty('location');
  });

  it('garde la sous-catégorie, et une ligne sans elle ne change pas d’empreinte', () => {
    const top = makeWardrobeItem({ id: 8, pieceType: PieceType.Tops });
    const withSubtype = { ...top, piece: { ...top.piece, subtype: PieceSubtype.FootballShirt } };
    const row = { table: SyncTable.Pieces, id: '8', list: RecordList.Active };
    expect(readRecord({ ...row, data: withSubtype })?.data).toEqual(withSubtype);

    const { subtype, ...oldPiece } = top.piece;
    expect(subtype).toBeNull();
    const oldRow = readRecord({ ...row, data: { ...top, piece: oldPiece } });
    expect(oldRow && recordFingerprint(oldRow)).toBe(recordFingerprint({ ...row, data: top }));
  });

  it('refuse une ligne dont l’identifiant ne correspond pas', () => {
    expect(
      readRecord({
        table: SyncTable.Outfits,
        id: 'autre',
        list: RecordList.Active,
        data: makeOutfit({ id: 'look' }),
      }),
    ).toBeNull();
    expect(
      readRecord({ table: SyncTable.WornEntries, id: 'w', list: RecordList.Active, data: 3 }),
    ).toBeNull();
  });

  it('donne la même empreinte quel que soit l’ordre des champs', () => {
    expect(fingerprint({ a: 1, b: [1, { c: 2, d: 3 }] })).toBe(
      fingerprint({ b: [1, { d: 3, c: 2 }], a: 1 }),
    );
    expect(fingerprint({ a: 1 })).not.toBe(fingerprint({ a: 2 }));
  });
});
