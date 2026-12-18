import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PieceType } from '../../../entities/piece/constants/categories';
import { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import { makeWardrobeItem } from '../../../test/factories';
import { readStoredWardrobe, renderApp } from '../../../test/renderApp';

const WARDROBE = [
  makeWardrobeItem({ id: 1, title: 'Barça domicile', pieceType: PieceType.Tops, thumbnail: '' }),
  makeWardrobeItem({ id: 2, title: 'Barça extérieur', pieceType: PieceType.Tops, thumbnail: '' }),
  makeWardrobeItem({
    id: 3,
    title: 'Pull marin',
    pieceType: PieceType.Tops,
    subtype: PieceSubtype.Sweater,
    thumbnail: '',
  }),
  makeWardrobeItem({ id: 4, title: 'Jean brut', pieceType: PieceType.Bottoms, thumbnail: '' }),
];

function isShown(title: string): boolean {
  return screen.queryByRole('heading', { name: title }) !== null;
}

describe('Garde-robe : sous-catégories', () => {
  it('range plusieurs hauts en maillots de foot, puis les filtre et les trouve', async () => {
    const { user } = renderApp('/garde-robe', { wardrobe: WARDROBE });
    expect(screen.queryByRole('group', { name: 'Sous-catégorie' })).not.toBeInTheDocument();
    await user.click(
      within(screen.getByRole('group', { name: 'Type de pièce' })).getByText('Hauts'),
    );

    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    await user.click(screen.getByLabelText('Sélectionner Barça domicile'));
    await user.click(screen.getByLabelText('Sélectionner Barça extérieur'));
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Sous-catégorie' }),
      'Maillot de foot',
    );
    expect(readStoredWardrobe().map((item) => item.piece.subtype)).toEqual([
      PieceSubtype.FootballShirt,
      PieceSubtype.FootballShirt,
      PieceSubtype.Sweater,
      null,
    ]);

    const subtypes = screen.getByRole('group', { name: 'Sous-catégorie' });
    await user.click(within(subtypes).getByText('Maillot de foot'));
    expect(isShown('Barça domicile')).toBe(true);
    expect(isShown('Pull marin')).toBe(false);

    await user.click(within(subtypes).getByText('Toutes'));
    await user.type(screen.getByLabelText('Rechercher'), 'maillot');
    expect(isShown('Barça extérieur')).toBe(true);
    expect(isShown('Pull marin')).toBe(false);
  });

  it('range d’après le nom les pièces sans sous-catégorie', async () => {
    const named = [
      makeWardrobeItem({ id: 1, title: 'Maillot Barça', pieceType: PieceType.Tops }),
      makeWardrobeItem({ id: 2, title: 'Haut rayé', pieceType: PieceType.Tops }),
      makeWardrobeItem({ id: 3, title: 'Jean brut', pieceType: PieceType.Bottoms }),
    ].map((item) => ({ ...item, piece: { ...item.piece, thumbnail: '' } }));
    const { user } = renderApp('/garde-robe', { wardrobe: named });
    await user.click(screen.getByRole('button', { name: 'Sélectionner' }));
    await user.click(screen.getByRole('button', { name: 'Tout sélectionner' }));
    await user.click(screen.getByRole('button', { name: 'Ranger d’après le nom (2)' }));

    expect(readStoredWardrobe().map((item) => item.piece.subtype)).toEqual([
      PieceSubtype.FootballShirt,
      null,
      PieceSubtype.Jeans,
    ]);
    expect(screen.queryByRole('button', { name: /Ranger d’après le nom/ })).not.toBeInTheDocument();
  });
});
