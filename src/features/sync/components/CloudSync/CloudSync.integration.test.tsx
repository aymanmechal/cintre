import { act, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../../test/factories';
import { readStoredOutfits, readStoredWardrobe, renderApp } from '../../../../test/renderApp';
import { listenToUserChanges, loadCurrentUser } from '../../../auth/api/authApi';
import type { AuthUser } from '../../../auth/types/auth';
import {
  readServerRows,
  resetServerRows,
  seedServerRows,
  setServerRow,
} from '../../../../test/fakeRowsApi';
import { pushCloudContent } from '../../api/cloudApi';
import { SNAPSHOTS_STORAGE_KEY } from '../../constants/snapshots';
import { SYNC_DELAY_MS, SYNC_STATE_STORAGE_KEY } from '../../constants/sync';
import { toIsoDate } from '../../../../shared/utils/dates';
import { PieceType } from '../../../../entities/piece/constants/categories';
import { PieceColor } from '../../../../entities/piece/constants/colors';

vi.mock('../../../auth/api/authApi', () => ({
  isAuthAvailable: () => true,
  listenToUserChanges: vi.fn(),
  loadCurrentUser: vi.fn(),
  signUp: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock('../../api/cloudApi', () => ({ pushCloudContent: vi.fn() }));
vi.mock('../../api/rowsApi', () => import('../../../../test/fakeRowsApi'));

const LEA = { id: 'user-1', email: 'lea@mail.fr', nickname: 'Léa' };
const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise' });
const JEANS = makeWardrobeItem({ id: 2, title: 'Jean' });
const LOOK = makeOutfit({ id: 'look', pieceIds: [1, 2] });

function mockCloud(outfits: (typeof LOOK)[]): void {
  seedServerRows(LEA.id, {
    wardrobe: [SHIRT, JEANS],
    trash: [],
    archive: [],
    outfits,
    wornLog: [],
  });
}

describe('Synchronisation', () => {
  let reportUser: (user: AuthUser | null) => void = () => {};

  beforeEach(() => {
    resetServerRows();
    vi.mocked(loadCurrentUser).mockResolvedValue(LEA);
    vi.mocked(pushCloudContent).mockResolvedValue();
    vi.mocked(listenToUserChanges).mockImplementation((onChange) => {
      reportUser = onChange;
      return () => {};
    });
  });

  it('garde les données de l’appareil quand la session se perd toute seule', async () => {
    mockCloud([LOOK]);
    renderApp('/compte', { wardrobe: [SHIRT, JEANS], outfits: [LOOK] });
    expect(await screen.findByText(/Garde-robe synchronisée/)).toBeInTheDocument();

    act(() => reportUser(null));

    expect(await screen.findByRole('button', { name: 'Créer mon compte' })).toBeInTheDocument();
    expect(readStoredOutfits()).toEqual([LOOK]);
    expect(readStoredWardrobe()).toEqual([SHIRT, JEANS]);
  });

  it('met de côté les tenues qu’une version en ligne effacerait, puis les rend', async () => {
    mockCloud([]);
    const { user } = renderApp('/compte', { wardrobe: [SHIRT, JEANS], outfits: [LOOK] });
    await waitFor(() => expect(readStoredOutfits()).toEqual([]));

    expect(await screen.findByRole('heading', { name: 'Données mises de côté' })).toBeVisible();
    expect(screen.getByText('1 tenue')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Récupérer' }));

    await waitFor(() => expect(readStoredOutfits()).toEqual([LOOK]));
    expect(
      screen.queryByRole('heading', { name: 'Données mises de côté' }),
    ).not.toBeInTheDocument();
    await waitFor(
      () =>
        expect(readServerRows(LEA.id)).toContainEqual(
          expect.objectContaining({ id: 'look', data: LOOK, deletedAt: null }),
        ),
      { timeout: SYNC_DELAY_MS * 2 },
    );
    await waitFor(
      () =>
        expect(pushCloudContent).toHaveBeenCalledWith(
          'user-1',
          expect.objectContaining({ outfits: [LOOK], syncVersion: 2 }),
        ),
      { timeout: SYNC_DELAY_MS * 2 },
    );
  });

  it('garde les copies mises de côté après une déconnexion volontaire', async () => {
    mockCloud([]);
    const { user } = renderApp('/compte', { wardrobe: [SHIRT, JEANS], outfits: [LOOK] });
    expect(await screen.findByText(/Garde-robe synchronisée/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Me déconnecter' }));

    await waitFor(() => expect(readStoredWardrobe()).toEqual([]));
    expect(localStorage.getItem(SYNC_STATE_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(SNAPSHOTS_STORAGE_KEY)).toContain('"look"');
    expect(
      screen.queryByRole('heading', { name: 'Données mises de côté' }),
    ).not.toBeInTheDocument();
  });

  it('ne met rien de côté quand la version en ligne contient déjà tout', async () => {
    mockCloud([LOOK]);
    renderApp('/compte', { wardrobe: [SHIRT], outfits: [LOOK] });
    expect(await screen.findByText(/Garde-robe synchronisée/)).toBeInTheDocument();
    await waitFor(() => expect(readStoredWardrobe()).toEqual([SHIRT, JEANS]));
    expect(
      screen.queryByRole('heading', { name: 'Données mises de côté' }),
    ).not.toBeInTheDocument();
  });

  it('garde en ligne, marquée supprimée, une pièce de la corbeille vidée ici', async () => {
    const trash = [{ item: JEANS, deletedOn: toIsoDate(new Date()) }];
    seedServerRows(LEA.id, { wardrobe: [SHIRT], trash, archive: [], outfits: [], wornLog: [] });
    const { user } = renderApp('/corbeille', { wardrobe: [SHIRT], trash });
    await waitFor(() => expect(localStorage.getItem(SYNC_STATE_STORAGE_KEY)).not.toBeNull());

    await user.click(screen.getByRole('button', { name: 'Vider la corbeille' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Vider' }));

    await waitFor(
      () =>
        expect(readServerRows(LEA.id)).toContainEqual(
          expect.objectContaining({ id: '2', list: 'trash', deletedAt: expect.any(String) }),
        ),
      { timeout: SYNC_DELAY_MS * 2 },
    );
    expect(readServerRows(LEA.id)).toContainEqual(
      expect.objectContaining({ id: '1', deletedAt: null }),
    );
  });

  it('applique une suppression faite sur un autre appareil au retour sur l’app', async () => {
    mockCloud([LOOK]);
    renderApp('/compte', { wardrobe: [SHIRT, JEANS], outfits: [LOOK] });
    expect(await screen.findByText(/Garde-robe synchronisée/)).toBeInTheDocument();

    const [look] = readServerRows(LEA.id).filter((row) => row.id === 'look');
    setServerRow(LEA.id, { ...look, deletedAt: new Date().toISOString() });
    act(() => window.dispatchEvent(new Event('focus')));

    await waitFor(() => expect(readStoredOutfits()).toEqual([]));
    expect(readStoredWardrobe()).toEqual([SHIRT, JEANS]);
  });

  it('envoie un changement de goût seul, sans attendre une autre synchro', async () => {
    const top = makeWardrobeItem({
      id: 1,
      title: 'Haut rouge',
      pieceType: PieceType.Tops,
      color: PieceColor.Red,
    });
    const bottom = makeWardrobeItem({
      id: 2,
      title: 'Jean noir',
      pieceType: PieceType.Bottoms,
      color: PieceColor.Black,
    });
    const wardrobe = [top, bottom];
    const tastes = { liked: [], disliked: [] };
    seedServerRows(LEA.id, { wardrobe, trash: [], archive: [], outfits: [], wornLog: [], tastes });
    const { user } = renderApp('/tenues/couleur/rouge', { wardrobe });
    // Première synchro finie : le miroir user_data est écrit.
    await waitFor(() =>
      expect(localStorage.getItem(SYNC_STATE_STORAGE_KEY)).toContain('"mirror":"'),
    );

    await user.click(await screen.findByRole('button', { name: 'J’aime cette idée' }));

    await waitFor(
      () =>
        expect(readServerRows(LEA.id)).toContainEqual(
          expect.objectContaining({
            table: 'user_settings',
            id: 'tastes',
            data: { liked: ['1-2'], disliked: [] },
          }),
        ),
      { timeout: SYNC_DELAY_MS * 2 },
    );
  });
});
