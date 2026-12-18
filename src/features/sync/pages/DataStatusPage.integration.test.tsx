import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { resetServerRows, seedServerRows } from '../../../test/fakeRowsApi';
import { renderApp } from '../../../test/renderApp';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { savePhoto } from '../../../shared/photos/utils/photoStore';
import { isAuthAvailable, loadCurrentUser } from '../../auth/api/authApi';
import { pushCloudContent } from '../api/cloudApi';

vi.mock('../../auth/api/authApi', () => ({
  isAuthAvailable: vi.fn(),
  listenToUserChanges: () => () => {},
  loadCurrentUser: vi.fn(),
  signUp: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock('../api/cloudApi', () => ({ pushCloudContent: vi.fn() }));
vi.mock('../api/rowsApi', () => import('../../../test/fakeRowsApi'));

const LEA = { id: 'user-1', email: 'lea@mail.fr', nickname: 'Léa' };

function valueOf(label: string): string | null | undefined {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent;
}

function mockStorage(persisted: boolean, granted: boolean) {
  const persist = vi.fn(async () => granted);
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: {
      estimate: async () => ({ usage: 2_345_000, quota: 1e10 }),
      persisted: async () => persisted,
      persist,
    },
  });
  return persist;
}

describe('État de mes données', () => {
  beforeEach(() => {
    vi.mocked(isAuthAvailable).mockReturnValue(false);
    vi.mocked(loadCurrentUser).mockResolvedValue(null);
    vi.mocked(pushCloudContent).mockResolvedValue();
    resetServerRows();
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'storage');
  });

  it('est accessible depuis la page Moi', async () => {
    const { user } = renderApp('/moi');
    await user.click(screen.getByRole('link', { name: /État de mes données/ }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'État de mes données' }),
    ).toBeInTheDocument();
  });

  it('compte ce qui est sur l’appareil et dit que tout reste ici sans compte', async () => {
    await savePhoto('photo-1', 'data:image/jpeg;base64,AAAA');
    renderApp('/mes-donnees', {
      wardrobe: [
        makeWardrobeItem({ id: 1 }),
        makeWardrobeItem({ id: 2 }, { status: OwnershipStatus.Wanted }),
      ],
      outfits: [makeOutfit()],
      wornLog: [{ id: 'e1', date: '2026-12-01', outfitId: 'outfit-1' }],
    });

    expect(valueOf('Pièces « Je l’ai »')).toBe('1');
    expect(valueOf('Envies')).toBe('1');
    expect(valueOf('Tenues')).toBe('1');
    expect(valueOf('Jours notés au calendrier')).toBe('1');
    await vi.waitFor(() => expect(valueOf('Photos enregistrées')).toBe('1'));
    expect(screen.getByText('Tout reste sur cet appareil.')).toBeInTheDocument();
    expect(screen.queryByText(/mise de côté/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ouvrir la corbeille/ })).toHaveAttribute(
      'href',
      '/corbeille',
    );
  });

  it('montre la place utilisée et demande au navigateur de protéger les données', async () => {
    const persist = mockStorage(false, true);
    const { user } = renderApp('/mes-donnees');

    expect(await screen.findByText(/environ 2,3 Mo/)).toBeInTheDocument();
    await user.click(
      await screen.findByRole('button', { name: 'Protéger mes données sur cet appareil' }),
    );

    expect(persist).toHaveBeenCalled();
    expect(await screen.findByText(/le navigateur gardera tes données/)).toBeInTheDocument();
    expect(screen.getByText('Données protégées')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Protéger/ })).not.toBeInTheDocument();
  });

  it('montre la synchro et la copie gardée quand la version en ligne remplace l’appareil', async () => {
    vi.mocked(isAuthAvailable).mockReturnValue(true);
    vi.mocked(loadCurrentUser).mockResolvedValue(LEA);
    const cloudItem = makeWardrobeItem({ id: 2, title: 'Pull en ligne' });
    seedServerRows(LEA.id, {
      wardrobe: [cloudItem],
      trash: [],
      archive: [],
      outfits: [],
      wornLog: [],
    });
    renderApp('/mes-donnees', { wardrobe: [makeWardrobeItem({ id: 1 })] });

    expect(await screen.findByText(/Garde-robe synchronisée/)).toBeInTheDocument();
    expect(screen.getByText('Connecté·e avec lea@mail.fr')).toBeInTheDocument();
    expect(screen.getByText(/Dernière synchro réussie le/)).toBeInTheDocument();
    expect(await screen.findByText('1 copie mise de côté')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Récupérer dans Mon compte/ })).toHaveAttribute(
      'href',
      '/compte',
    );
  });
});
