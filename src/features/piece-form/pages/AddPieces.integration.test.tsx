import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { AiRefusal, AiRefusedError } from '../../../shared/supabase/aiFunctions';
import { readStoredWardrobe, renderApp } from '../../../test/renderApp';
import { loadCurrentUser } from '../../auth/api/authApi';
import { recognizePhoto } from '../api/recognizeApi';

const PHOTO = vi.hoisted(() => 'data:image/jpeg;base64,cGhvdG8=');

vi.mock('../../../shared/photos/utils/resizePhoto', () => ({ resizePhoto: async () => PHOTO }));
vi.mock('../api/recognizeApi', () => ({ recognizePhoto: vi.fn() }));
vi.mock('../../auth/api/authApi', () => ({
  isAuthAvailable: () => true,
  listenToUserChanges: () => () => {},
  loadCurrentUser: vi.fn(),
}));
vi.mock('../../sync/api/cloudApi', () => ({
  fetchCloudContent: vi.fn().mockResolvedValue(null),
  fetchCloudUpdatedAt: vi.fn().mockResolvedValue(null),
  pushCloudContent: vi.fn().mockResolvedValue(undefined),
}));

const SIGNED_IN_USER = { id: 'u', email: 'a@b.fr', nickname: 'A' };

function photoFiles(count: number): File[] {
  return Array.from({ length: count }, (_, index) => {
    return new File(['photo'], `piece-${index}.jpg`, { type: 'image/jpeg' });
  });
}

function card(position: number): HTMLElement {
  return screen.getByRole('listitem', { name: `Photo ${position}` });
}

describe('Ajouter plusieurs photos', () => {
  beforeEach(() => {
    vi.mocked(recognizePhoto).mockReset();
    vi.mocked(loadCurrentUser).mockResolvedValue(SIGNED_IN_USER);
  });

  it('est proposé depuis la page Ajouter', async () => {
    const { user } = renderApp('/ajouter');
    await user.click(screen.getByRole('link', { name: /Ajouter plusieurs photos/ }));
    expect(
      await screen.findByRole('heading', { name: 'Ajouter plusieurs pièces' }),
    ).toBeInTheDocument();
  });

  it('reconnaît les photos une par une et s’arrête au quota du jour', async () => {
    vi.mocked(recognizePhoto)
      .mockResolvedValueOnce({ title: 'Pull gris', pieceType: 'hauts', color: 'gris' })
      .mockRejectedValueOnce(new AiRefusedError(AiRefusal.QuotaExceeded));
    const { user } = renderApp('/ajouter/plusieurs');
    await screen.findByText(/je remplis le nom/);
    await user.upload(screen.getByTestId('batch-photos'), photoFiles(3));

    expect(
      await screen.findByText(/Limite du jour atteinte/, undefined, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(recognizePhoto).toHaveBeenCalledTimes(2);
    expect(within(card(1)).getByLabelText(/^Nom/)).toHaveValue('Pull gris');
    expect(within(card(1)).getByLabelText('Couleur')).toHaveValue('gris');
    expect(within(card(1)).getByLabelText('Sous-catégorie')).toHaveValue('pull');
    expect(within(card(3)).getByText('À compléter')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ajouter les 3 pièces' }));
    expect(screen.getByText(/Complète les pièces/)).toBeInTheDocument();
    expect(readStoredWardrobe()).toEqual([]);

    await user.type(within(card(2)).getByLabelText(/^Nom/), 'Jean brut');
    await user.selectOptions(within(card(2)).getByLabelText('Type'), 'Bas');
    expect(within(card(2)).getByLabelText('Sous-catégorie')).toHaveValue('jean');
    await user.click(within(card(2)).getByRole('button', { name: /^J.en ai envie$/ }));
    await user.click(within(card(3)).getByRole('button', { name: 'Retirer la photo 3' }));
    await user.click(screen.getByRole('button', { name: 'Ajouter les 2 pièces' }));

    await waitFor(() => expect(readStoredWardrobe()).toHaveLength(2));
    expect(
      readStoredWardrobe().map(({ piece, status }) => [piece.title, piece.subtype, status]),
    ).toEqual([
      ['Pull gris', 'pull', OwnershipStatus.Owned],
      ['Jean brut', 'jean', OwnershipStatus.Wanted],
    ]);
    expect(readStoredWardrobe()[0].piece).toMatchObject({
      pieceType: 'hauts',
      color: 'gris',
      photoId: expect.any(String),
    });
    expect(await screen.findByRole('heading', { name: 'Ma garde-robe' })).toBeInTheDocument();
  });

  it('sans compte, ne reconnaît rien et garde 20 photos au plus', async () => {
    vi.mocked(loadCurrentUser).mockResolvedValue(null);
    const { user } = renderApp('/ajouter/plusieurs');
    await user.upload(screen.getByTestId('batch-photos'), photoFiles(21));

    expect(screen.getByText(/20 photos au plus/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem', { name: /^Photo / })).toHaveLength(20);
    await waitFor(() => expect(screen.getAllByText('À compléter')).toHaveLength(20), {
      timeout: 20_000,
    });
    expect(recognizePhoto).not.toHaveBeenCalled();
  }, 30_000);
});
