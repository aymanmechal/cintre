import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PieceType } from '../../../entities/piece/constants/categories';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { readStoredWardrobe, renderApp } from '../../../test/renderApp';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { toIsoDate } from '../../../shared/utils/dates';

const TODAY = new Date(2026, 2, 15, 12, 0);

function isoDaysAgo(days: number): string {
  return toIsoDate(new Date(2026, 2, 15 - days));
}

const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise lin', thumbnail: '' });
const SHOES = makeWardrobeItem(
  { id: 2, title: 'Baskets', pieceType: PieceType.Shoes, thumbnail: '' },
  { lastWornOn: isoDaysAgo(2) },
);
const WISH = makeWardrobeItem(
  { id: 3, title: 'Montre dorée', pieceType: PieceType.Watches, thumbnail: '' },
  { status: OwnershipStatus.Wanted },
);
const ITEMS = [SHIRT, SHOES, WISH];

function cardOf(title: string): HTMLElement {
  return screen.getByRole('heading', { name: title }).closest('article') as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Garde-robe : affichage', () => {
  it('invite à ajouter une pièce quand elle est vide', () => {
    renderApp('/garde-robe');
    expect(screen.getByText('Ta garde-robe est vide')).toBeInTheDocument();
  });

  it('montre une seule grille par ajout récent, avec le type sur chaque carte, sans les envies', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(screen.getByRole('heading', { name: 'Tout' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Chemises' })).not.toBeInTheDocument();
    const titles = screen.getAllByRole('heading', { level: 3 }).map((title) => title.textContent);
    expect(titles).toEqual(['Baskets', 'Chemise lin']);
    expect(within(cardOf('Chemise lin')).getByText('Chemises')).toBeInTheDocument();
    expect(within(cardOf('Baskets')).getByText('Chaussures')).toBeInTheDocument();
    expect(screen.queryByText('Montre dorée')).not.toBeInTheDocument();
  });

  it('préselectionne le type passé dans l’URL', () => {
    renderApp('/garde-robe?type=chaussures', { wardrobe: ITEMS });
    expect(screen.getByRole('button', { name: 'Chaussures', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Baskets' })).toBeInTheDocument();
    expect(screen.queryByText('Chemise lin')).not.toBeInTheDocument();
  });

  it('affiche les compteurs des deux onglets', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(screen.getByRole('button', { name: /Mes pièces\s*2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mes envies\s*1/ })).toBeInTheDocument();
  });

  it('montre les envies dans leur onglet', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: /Mes envies/ }));
    expect(screen.getByText('Montre dorée')).toBeInTheDocument();
    expect(screen.queryByText('Chemise lin')).not.toBeInTheDocument();
  });

  it('filtre par type', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(
      within(screen.getByRole('group', { name: 'Type de pièce' })).getByRole('button', {
        name: 'Chaussures',
      }),
    );
    expect(screen.getByRole('link', { name: 'Baskets' })).toBeInTheDocument();
    expect(screen.queryByText('Chemise lin')).not.toBeInTheDocument();
  });

  it('ne propose plus de regroupement', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(screen.queryByLabelText('Regrouper')).not.toBeInTheDocument();
  });

  it('marque les envies d’un badge « Envie »', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: /Mes envies/ }));
    expect(within(cardOf('Montre dorée')).getByText('Envie')).toBeInTheDocument();
  });
});

describe('Garde-robe : pièces oubliées', () => {
  it('affiche la date de dernier port, ou le badge « À ressortir » pour une pièce oubliée', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(within(cardOf('Chemise lin')).getByText('À ressortir')).toBeInTheDocument();
    expect(within(cardOf('Baskets')).getByText('Portée il y a 2 jours')).toBeInTheDocument();
    expect(within(cardOf('Baskets')).queryByText('À ressortir')).not.toBeInTheDocument();
  });

  it('affiche le bandeau de rappel au singulier', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(screen.getByText(/1 pièce dort dans ta garde-robe/)).toBeInTheDocument();
  });

  it("trie les plus oubliées d'abord et masque le bandeau", async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: 'Voir les plus oubliées' }));
    expect(screen.getByLabelText('Trier par')).toHaveValue('oubliees');
    expect(screen.queryByText(/dort dans ta garde-robe/)).not.toBeInTheDocument();
  });
});

describe('Garde-robe : dernier port', () => {
  it('ne propose aucun bouton pour marquer une pièce comme portée, même en mode Sélectionner', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    expect(screen.queryByRole('button', { name: /Portée aujourd'hui/ })).not.toBeInTheDocument();
  });

  it('affiche la date mise à jour par une tenue notée au calendrier', () => {
    renderApp('/garde-robe', {
      wardrobe: ITEMS,
      outfits: [makeOutfit({ id: 'o1', name: 'Sortie', pieceIds: [1, 2] })],
      wornLog: [{ id: 'e1', date: isoDaysAgo(1), outfitId: 'o1' }],
    });
    expect(within(cardOf('Chemise lin')).getByText('Portée hier')).toBeInTheDocument();
    expect(screen.queryByText(/dort dans ta garde-robe/)).not.toBeInTheDocument();
  });
});

describe('Garde-robe : un seul mode « Sélectionner »', () => {
  it('ne propose plus de mode « Modifier »', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(screen.queryByRole('button', { name: 'Modifier' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    expect(screen.queryByRole('button', { name: 'Modifier' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Modifier Chemise lin' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Retirer Chemise lin de ma garde-robe' }),
    ).not.toBeInTheDocument();
  });

  it('ne montre plus le choix de statut ni le lien de modification sur les cartes', () => {
    renderApp('/garde-robe', { wardrobe: ITEMS });
    expect(within(cardOf('Chemise lin')).queryByRole('combobox')).not.toBeInTheDocument();
    expect(within(cardOf('Chemise lin')).queryByRole('link', { name: /^Modifier/ })).toBeNull();
  });
});

describe('Garde-robe : ouvrir une pièce', () => {
  it('ouvre la fiche de la pièce en cliquant sur la carte', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('link', { name: 'Chemise lin' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Chemise lin' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Modifier' })).toBeInTheDocument();
  });

  it('ne fait pas de lien pendant la sélection', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    expect(screen.queryByRole('link', { name: 'Chemise lin' })).not.toBeInTheDocument();
  });

  it('garde le bouton favori indépendant du lien', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: ITEMS });
    await user.click(screen.getByRole('button', { name: 'Ajouter Chemise lin aux favoris' }));
    expect(readStoredWardrobe()[0].piece.isFavorite).toBe(true);
    expect(screen.getByRole('link', { name: 'Chemise lin' })).toBeInTheDocument();
  });
});

describe('Garde-robe : sauvegarde', () => {
  it('recharge ce qui est dans le localStorage', () => {
    renderApp('/garde-robe', { wardrobe: [SHIRT] });
    expect(screen.getByText('Chemise lin')).toBeInTheDocument();
  });
});
