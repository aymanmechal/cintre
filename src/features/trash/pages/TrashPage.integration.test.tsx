import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import {
  readStoredOutfitTrash,
  readStoredOutfits,
  readStoredTrash,
  readStoredWardrobe,
  renderApp,
} from '../../../test/renderApp';
import { toIsoDate } from '../../../shared/utils/dates';

const ITEM = makeWardrobeItem({ id: 7, title: 'Chemise 7', thumbnail: '' });
const TODAY = toIsoDate(new Date());
const OUTFIT = makeOutfit({ id: 'tenue-1', name: 'Tenue du lundi', pieceIds: [7] });

describe('Corbeille', () => {
  it('reçoit la pièce supprimée, accessible depuis la page Moi', async () => {
    const { user } = renderApp('/garde-robe/7/modifier', { wardrobe: [ITEM] });
    await user.click(screen.getByRole('button', { name: 'Supprimer' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Supprimer' }));

    await waitFor(() => expect(readStoredTrash()).toHaveLength(1));
    await user.click(screen.getByRole('link', { name: 'Moi' }));
    await user.click(await screen.findByRole('link', { name: /Corbeille\s*1/ }));
    expect(screen.getByRole('heading', { name: 'Chemise 7' })).toBeInTheDocument();
    expect(screen.getByText('Disparaît dans 30 jours')).toBeInTheDocument();
  });

  it('restaure une pièce dans la garde-robe', async () => {
    const { user } = renderApp('/corbeille', { trash: [{ item: ITEM, deletedOn: TODAY }] });
    await user.click(screen.getByRole('button', { name: 'Restaurer' }));

    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
    await waitFor(() => expect(readStoredWardrobe()).toEqual([ITEM]));
    expect(readStoredTrash()).toEqual([]);
  });

  it('vide la corbeille après confirmation', async () => {
    const { user } = renderApp('/corbeille', { trash: [{ item: ITEM, deletedOn: TODAY }] });
    await user.click(screen.getByRole('button', { name: 'Vider la corbeille' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Vider' }));

    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
    await waitFor(() => expect(readStoredTrash()).toEqual([]));
  });

  it('oublie les pièces restées plus de 30 jours', () => {
    renderApp('/corbeille', { trash: [{ item: ITEM, deletedOn: '2000-01-01' }] });
    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
  });

  it('restaure une tenue dans la liste des tenues', async () => {
    const { user } = renderApp('/corbeille', {
      wardrobe: [ITEM],
      outfitTrash: [{ outfit: OUTFIT, deletedOn: TODAY }],
    });
    expect(screen.getByRole('heading', { name: 'Tenue du lundi' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restaurer' }));

    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
    await waitFor(() => expect(readStoredOutfits()).toEqual([OUTFIT]));
    expect(readStoredOutfitTrash()).toEqual([]);
  });

  it('vide aussi les tenues de la corbeille', async () => {
    const { user } = renderApp('/corbeille', {
      trash: [{ item: ITEM, deletedOn: TODAY }],
      outfitTrash: [{ outfit: OUTFIT, deletedOn: TODAY }],
    });
    expect(screen.getByRole('heading', { name: 'Tenues' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Vider la corbeille' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Vider' }));

    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
    await waitFor(() => expect(readStoredOutfitTrash()).toEqual([]));
  });

  it('oublie les tenues restées plus de 30 jours', () => {
    renderApp('/corbeille', { outfitTrash: [{ outfit: OUTFIT, deletedOn: '2000-01-01' }] });
    expect(screen.getByText('Corbeille vide')).toBeInTheDocument();
  });
});
