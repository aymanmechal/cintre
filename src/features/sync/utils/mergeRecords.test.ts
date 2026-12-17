import { afterEach, describe, expect, it, vi } from 'vitest';
import { noteServerDate, serverNow } from '../../../shared/supabase/serverClock';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { RecordList, SyncTable, type ServerRow, type SyncRecord } from '../types/sync';
import { mergeRecords } from './mergeRecords';
import { contentToRecords, recordFingerprint, recordKey } from './syncRecords';

const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise' });
const JEANS = makeWardrobeItem({ id: 2, title: 'Jean' });
const OLD_LOOK = makeOutfit({ id: 'old', pieceIds: [1] });
const NEW_LOOK = makeOutfit({ id: 'new', pieceIds: [1, 2] });
const BEFORE = '2026-12-01T10:00:00.000Z';
const AFTER = '2026-12-01T12:00:00.000Z';

function records(content: Partial<Parameters<typeof contentToRecords>[0]>): SyncRecord[] {
  return contentToRecords({
    wardrobe: [],
    trash: [],
    archive: [],
    outfits: [],
    wornLog: [],
    ...content,
  });
}

function rows(list: SyncRecord[], updatedAt = BEFORE): ServerRow[] {
  return list.map((record) => ({ ...record, deletedAt: null, updatedAt }));
}

function shadowOf(list: SyncRecord[]): Record<string, string> {
  return Object.fromEntries(list.map((record) => [recordKey(record), recordFingerprint(record)]));
}

function synced(list: SyncRecord[], pending: Record<string, string> = {}) {
  return { shadow: shadowOf(list), pending };
}

const renamed = (name: string) => records({ wardrobe: [makeWardrobeItem({ id: 1, title: name })] });

describe('mergeRecords', () => {
  it('applique les changements faits ailleurs quand rien n’a changé ici', () => {
    const base = records({ wardrobe: [SHIRT, JEANS] });
    const server = rows(
      records({ wardrobe: [makeWardrobeItem({ id: 1, title: 'Chemise bleue' })] }),
    );
    server.push({ ...rows(records({ wardrobe: [JEANS] }))[0], deletedAt: AFTER });

    const result = mergeRecords(base, server, synced(base));

    expect(result.records.map((record) => record.data)).toEqual([server[0].data]);
    expect(result.upserts).toEqual([]);
    expect(result.deletions).toEqual([]);
  });

  it('envoie les changements faits ici seulement', () => {
    const base = records({ wardrobe: [SHIRT, JEANS] });
    const local = [...renamed('Chemise verte'), ...records({ outfits: [NEW_LOOK] })];

    const result = mergeRecords(local, rows(base), synced(base));

    expect(result.upserts).toEqual(local);
    expect(result.deletions.map(recordKey)).toEqual(['pieces:2']);
    expect(result.shadow).toEqual(shadowOf(local));
  });

  it('garde le dernier écrit quand une ligne a changé des deux côtés', () => {
    const base = renamed('Chemise');
    const server = rows(renamed('Nom en ligne'), AFTER);

    const localOlder = mergeRecords(
      renamed('Nom ici'),
      server,
      synced(base, { 'pieces:1': BEFORE }),
    );
    const localNewer = mergeRecords(
      renamed('Nom ici'),
      server,
      synced(base, { 'pieces:1': '2026-12-01T13:00:00.000Z' }),
    );

    expect(localOlder.records).toEqual(renamed('Nom en ligne'));
    expect(localOlder.upserts).toEqual([]);
    expect(localNewer.records).toEqual(renamed('Nom ici'));
    expect(localNewer.upserts).toEqual(renamed('Nom ici'));
  });

  it('ne fait pas revenir une ligne supprimée ailleurs avant une modification ici plus ancienne', () => {
    const base = renamed('Chemise');
    const deleted = { ...rows(base)[0], deletedAt: AFTER, updatedAt: AFTER };

    const result = mergeRecords(
      renamed('Nom ici'),
      [deleted],
      synced(base, { 'pieces:1': BEFORE }),
    );

    expect(result.records).toEqual([]);
    expect(result.upserts).toEqual([]);
    expect(result.shadow).toEqual({});
  });

  it('n’envoie aucune suppression depuis un appareil vide', () => {
    const base = records({ wardrobe: [SHIRT], outfits: [OLD_LOOK] });

    const result = mergeRecords([], rows(base), synced(base));

    expect(result.deletions).toEqual([]);
    expect(result.records).toEqual(base);
  });

  it('ne touche pas à une ligne que l’app ne sait pas lire', () => {
    const unreadable: ServerRow = {
      table: SyncTable.Pieces,
      id: '1',
      list: RecordList.Active,
      data: { piece: { id: 'pas un nombre' } },
      deletedAt: null,
      updatedAt: AFTER,
    };
    const local = records({ wardrobe: [SHIRT] });

    const result = mergeRecords(local, [unreadable], synced(local));

    expect(result.records).toEqual(local);
    expect(result.upserts).toEqual([]);
    expect(result.deletions).toEqual([]);
  });

  describe('première synchro de l’appareil', () => {
    it('prend les lignes en ligne si le compte en a', () => {
      const server = rows(records({ wardrobe: [JEANS] }));

      const result = mergeRecords(records({ wardrobe: [SHIRT] }), server, null);

      expect(result.records).toEqual(records({ wardrobe: [JEANS] }));
      expect(result.upserts).toEqual([]);
    });

    it('envoie le contenu local si le compte n’a aucune ligne', () => {
      const local = records({ wardrobe: [SHIRT], outfits: [OLD_LOOK] });

      const result = mergeRecords(local, [], null);

      expect(result.upserts).toEqual(local);
      expect(result.shadow).toEqual(shadowOf(local));
    });
  });

  it('garde l’ordre local et range les nouveautés comme l’app', () => {
    const local = records({ wardrobe: [JEANS], outfits: [OLD_LOOK] });
    const server = rows(records({ wardrobe: [SHIRT, JEANS], outfits: [OLD_LOOK, NEW_LOOK] }));

    const result = mergeRecords(local, server, synced(local));

    expect(result.records).toEqual(
      records({ wardrobe: [JEANS, SHIRT], outfits: [NEW_LOOK, OLD_LOOK] }),
    );
  });

  it('déplace une tenue dans la corbeille comme une modification de sa ligne', () => {
    const base = records({ outfits: [OLD_LOOK] });
    const local = records({ outfitTrash: [{ outfit: OLD_LOOK, deletedOn: '2026-12-17' }] });

    const result = mergeRecords(local, rows(base), synced(base));

    expect(result.upserts).toEqual(local);
    expect(result.upserts[0]).toMatchObject({ table: 'outfits', id: 'old', list: 'trash' });
    expect(result.deletions).toEqual([]);
  });

  describe('appareil à l’heure fausse, corrigée par l’heure du serveur', () => {
    const base = renamed('Chemise');
    const real = Date.parse(BEFORE);

    afterEach(() => {
      noteServerDate(new Date().toUTCString(), Date.now(), Date.now());
      vi.useRealTimers();
    });

    // Changement fait ici quand il est `changedAt` au serveur, l'appareil décalé de `skew`.
    function pendingAt(changedAt: number, skew: number): Record<string, string> {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(changedAt + skew);
      noteServerDate(new Date(changedAt).toUTCString(), Date.now(), Date.now());
      return { 'pieces:1': serverNow().toISOString() };
    }

    it('un appareil en avance d’une heure ne gagne pas sur un changement fait ensuite ailleurs', () => {
      const server = rows(renamed('Nom en ligne'), new Date(real + 5 * 60_000).toISOString());

      const result = mergeRecords(
        renamed('Nom ici'),
        server,
        synced(base, pendingAt(real, 3_600_000)),
      );

      expect(result.records).toEqual(renamed('Nom en ligne'));
      expect(result.upserts).toEqual([]);
    });

    it('un appareil en retard d’une heure gagne sur un changement fait avant ailleurs', () => {
      const server = rows(renamed('Nom en ligne'), new Date(real).toISOString());

      const result = mergeRecords(
        renamed('Nom ici'),
        server,
        synced(base, pendingAt(real + 5 * 60_000, -3_600_000)),
      );

      expect(result.records).toEqual(renamed('Nom ici'));
      expect(result.upserts).toEqual(renamed('Nom ici'));
    });
  });
});
