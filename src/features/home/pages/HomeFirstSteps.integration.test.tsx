import { cleanup, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { renderApp } from '../../../test/renderApp';
import { FIRST_STEPS_STORAGE_KEY } from '../constants/firstSteps';

const firstSteps = () => screen.queryByRole('region', { name: 'Premiers pas' });

describe('Accueil : premiers pas', () => {
  it('guide un compte vide sans afficher de chiffres à zéro', () => {
    renderApp('/');
    const block = within(screen.getByRole('region', { name: 'Premiers pas' }));

    expect(block.getByText('0 sur 3')).toBeInTheDocument();
    expect(block.getByRole('link', { name: 'Ajouter' })).toHaveAttribute('href', '/ajouter');
    expect(block.getByText('Il te faut au moins 2 pièces.')).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Ta garde-robe en chiffres' }),
    ).not.toBeInTheDocument();
  });

  it('propose la tenue une fois deux pièces ajoutées', () => {
    renderApp('/', { wardrobe: [makeWardrobeItem({ id: -10 }), makeWardrobeItem({ id: -11 })] });
    const block = within(screen.getByRole('region', { name: 'Premiers pas' }));

    expect(block.getByText('1 sur 3')).toBeInTheDocument();
    expect(block.getByRole('link', { name: 'Composer' })).toHaveAttribute('href', '/tenues');
  });

  it("n'apparaît pas quand tout est déjà fait", () => {
    renderApp('/', {
      wardrobe: [makeWardrobeItem({ id: 1 }), makeWardrobeItem({ id: 2 })],
      outfits: [makeOutfit({ id: 'tenue' })],
      wornLog: [{ id: 'port', date: '2026-12-01', outfitId: 'tenue' }],
    });
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(firstSteps()).not.toBeInTheDocument();
  });

  it('reste masqué sur cet appareil après « Masquer »', async () => {
    const { user } = renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Masquer les premiers pas' }));

    expect(firstSteps()).not.toBeInTheDocument();
    expect(localStorage.getItem(FIRST_STEPS_STORAGE_KEY)).toBe('"hidden"');

    cleanup();
    renderApp('/');
    expect(firstSteps()).not.toBeInTheDocument();
  });
});
