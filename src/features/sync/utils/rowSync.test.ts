import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import {
  migrateMyUserData,
  readServerRows,
  resetServerRows,
  setServerRow,
  upsertRecords,
} from '../../../test/fakeRowsApi';
import { pushCloudContent } from '../api/cloudApi';
import { RecordList, SyncTable, type CloudContent } from '../types/sync';
import { syncRows } from './rowSync';
import { loadSyncState, notePendingChanges } from './syncStateStore';

vi.mock('../api/cloudApi', () => ({ pushCloudContent: vi.fn() }));
vi.mock('../api/rowsApi', () => import('../../../test/fakeRowsApi'));
vi.mock('./photoSync', () => ({ syncPhotos: vi.fn() }));

const USER = 'user-1';
const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise' });
const LOOK = makeOutfit({ id: 'look', pieceIds: [1] });
const OLD_LOOK = makeOutfit({ id: 'old', pieceIds: [2] });
const EMPTY: CloudContent = { wardrobe: [], trash: [], archive: [], outfits: [], wornLog: [] };

function device(content: CloudContent) {
  const target = {
    content,
    readLocal: () => target.content,
    apply: vi.fn((incoming: CloudContent) => {
      target.content = incoming;
    }),
  };
  return target;
}

beforeEach(() => {
  resetServerRows();
  vi.mocked(pushCloudContent).mockResolvedValue();
});

describe('syncRows', () => {
  it('migre le compte, envoie le contenu local puis écrit le miroir user_data', async () => {
    const phone = device({ ...EMPTY, wardrobe: [SHIRT], outfits: [LOOK] });

    expect(await syncRows(USER, phone)).toBe(true);

    expect(migrateMyUserData).toHaveBeenCalledOnce();
    expect(readServerRows(USER).map((row) => row.id)).toEqual(['1', 'look', 'tastes']);
    expect(pushCloudContent).toHaveBeenCalledWith(
      USER,
      expect.objectContaining({
        syncVersion: 2,
        wardrobe: [{ ...SHIRT, location: 'armoire' }],
        outfits: [LOOK],
      }),
    );
    expect(loadSyncState(USER)?.pending).toEqual({});
  });

  it('écrit le miroir avec les données telles qu’en ligne, sans les tenues en corbeille', async () => {
    const raw = { piece: { id: 9, title: 'Ancienne' }, location: 'armoire' };
    setServerRow(USER, {
      table: SyncTable.Pieces,
      id: '9',
      list: RecordList.Active,
      data: raw,
      deletedAt: null,
      updatedAt: '2026-12-01T00:00:00.000Z',
    });
    setServerRow(USER, {
      table: SyncTable.Outfits,
      id: 'old',
      list: RecordList.Trash,
      data: { outfit: OLD_LOOK, deletedOn: '2026-12-01' },
      deletedAt: null,
      updatedAt: '2026-12-01T00:00:00.000Z',
    });
    const phone = device(EMPTY);

    await syncRows(USER, phone);

    expect(phone.apply).toHaveBeenCalledWith(
      expect.objectContaining({ outfitTrash: [{ outfit: OLD_LOOK, deletedOn: '2026-12-01' }] }),
    );
    const mirror = vi.mocked(pushCloudContent).mock.calls[0][1];
    expect(mirror).toMatchObject({ wardrobe: [raw], outfits: [] });
    expect(mirror).not.toHaveProperty('outfitTrash');
  });

  it('ne réécrit pas le miroir quand rien n’a changé', async () => {
    const phone = device({ ...EMPTY, wardrobe: [SHIRT] });
    await syncRows(USER, phone);

    await syncRows(USER, phone);

    expect(pushCloudContent).toHaveBeenCalledOnce();
    expect(migrateMyUserData).toHaveBeenCalledOnce();
  });

  it('n’applique rien si le contenu local change pendant la synchro', async () => {
    const phone = device({ ...EMPTY, wardrobe: [SHIRT] });
    vi.mocked(upsertRecords).mockImplementationOnce(async () => {
      phone.content = { ...EMPTY, wardrobe: [SHIRT, makeWardrobeItem({ id: 2 })] };
    });

    expect(await syncRows(USER, phone)).toBe(false);

    expect(phone.apply).not.toHaveBeenCalled();
    expect(loadSyncState(USER)).toBeNull();
  });

  it('fusionne deux appareils sans rien perdre', async () => {
    const phone = device({ ...EMPTY, wardrobe: [SHIRT] });
    const laptop = device(EMPTY);
    await syncRows(USER, phone);
    localStorage.clear();
    await syncRows(USER, laptop);
    const laptopState = localStorage.getItem('cintre.sync');

    laptop.content = { ...laptop.content, outfits: [LOOK] };
    notePendingChanges(USER, laptop.content, new Date());
    await syncRows(USER, laptop);
    localStorage.setItem('cintre.sync', laptopState ?? '');
    phone.content = { ...phone.content, wardrobe: [{ ...SHIRT, lastWornOn: '2026-12-16' }] };
    await syncRows(USER, phone);

    expect(phone.content.outfits).toEqual([LOOK]);
    expect(phone.content.wardrobe).toEqual([{ ...SHIRT, lastWornOn: '2026-12-16' }]);
  });
});

describe('notePendingChanges', () => {
  it('garde l’heure du premier changement local pas encore envoyé', async () => {
    const phone = device({ ...EMPTY, wardrobe: [SHIRT] });
    await syncRows(USER, phone);
    const changed = { ...EMPTY, wardrobe: [{ ...SHIRT, lastWornOn: '2026-12-16' }] };

    expect(notePendingChanges(USER, changed, new Date('2026-12-17T10:00:00Z'))).toBe(true);
    notePendingChanges(USER, changed, new Date('2026-12-17T11:00:00Z'));

    expect(loadSyncState(USER)?.pending).toEqual({ 'pieces:1': '2026-12-17T10:00:00.000Z' });
    expect(notePendingChanges(USER, phone.content, new Date())).toBe(false);
  });
});
