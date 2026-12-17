import { act, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../../test/factories';
import { readStoredOutfits, readStoredWardrobe, renderApp } from '../../../../test/renderApp';
import { listenToUserChanges, loadCurrentUser } from '../../../auth/api/authApi';
import type { AuthUser } from '../../../auth/types/auth';
import { fetchCloudContent, pushCloudContent } from '../../api/cloudApi';
import { SNAPSHOTS_STORAGE_KEY } from '../../constants/snapshots';
import { SYNC_DELAY_MS } from '../../constants/sync';
import { buildCloudContent } from '../../utils/cloudContent';

vi.mock('../../../auth/api/authApi', () => ({
  isAuthAvailable: () => true,
  listenToUserChanges: vi.fn(),
  loadCurrentUser: vi.fn(),
  signUp: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock('../../api/cloudApi', () => ({
  fetchCloudContent: vi.fn(),
  fetchCloudUpdatedAt: vi.fn().mockResolvedValue(null),
  pushCloudContent: vi.fn(),
}));

const LEA = { id: 'user-1', email: 'lea@mail.fr', nickname: 'Léa' };
const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise' });
const JEANS = makeWardrobeItem({ id: 2, title: 'Jean' });
const LOOK = makeOutfit({ id: 'look', pieceIds: [1, 2] });

function mockCloud(outfits: (typeof LOOK)[]): void {
  vi.mocked(fetchCloudContent).mockResolvedValue(
    buildCloudContent(
      { wardrobe: [SHIRT, JEANS], trash: [], archive: [], outfits, wornLog: [] },
      '2025-03-10',
    ),
  );
}

describe('Synchronisation', () => {
  let reportUser: (user: AuthUser | null) => void = () => {};

  beforeEach(() => {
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
        expect(pushCloudContent).toHaveBeenCalledWith(
          'user-1',
          expect.objectContaining({ outfits: [LOOK] }),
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
});
