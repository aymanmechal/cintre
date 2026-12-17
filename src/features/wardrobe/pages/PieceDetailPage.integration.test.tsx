import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { renderApp } from '../../../test/renderApp';
import { PieceType } from '../../../entities/piece/constants/categories';

const CARDIGAN = makeWardrobeItem({
  id: 1,
  title: 'Cardigan mohair',
  brand: 'Arket',
  price: 120,
  material: 'Mohair',
  thumbnail: '',
});
const JEAN = makeWardrobeItem({
  id: 2,
  title: 'Jean',
  pieceType: PieceType.Bottoms,
  thumbnail: '',
});
const OUTFIT = makeOutfit({ id: 'o1', name: 'Cosy mohair', pieceIds: [1, 2] });

describe('Fiche pièce', () => {
  it('affiche la pièce, ses infos et un lien « Modifier » vers le formulaire', async () => {
    renderApp('/garde-robe/1', { wardrobe: [CARDIGAN, JEAN] });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Cardigan mohair' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Arket')).toBeInTheDocument();
    expect(screen.getByText('Mohair')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Modifier' })).toHaveAttribute(
      'href',
      '/garde-robe/1/modifier',
    );
  });

  it('montre le coût par port et les tenues qui contiennent la pièce', async () => {
    renderApp('/garde-robe/1', {
      wardrobe: [CARDIGAN, JEAN],
      outfits: [OUTFIT],
      wornLog: [
        { id: 'e1', date: '2026-01-02', outfitId: 'o1' },
        { id: 'e2', date: '2026-01-03', outfitId: 'o1' },
      ],
    });
    expect(await screen.findByText('60,00 €')).toBeInTheDocument();
    expect(screen.getByText('Cosy mohair')).toBeInTheDocument();
  });

  it('affiche « Pièce introuvable » pour une pièce absente', async () => {
    renderApp('/garde-robe/99', { wardrobe: [CARDIGAN] });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Pièce introuvable' }),
    ).toBeInTheDocument();
  });
});
