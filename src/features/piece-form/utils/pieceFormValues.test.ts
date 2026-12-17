import { describe, expect, it } from 'vitest';
import { makePiece, makeWardrobeItem } from '../../../test/factories';
import { PieceColor } from '../../../entities/piece/constants/colors';
import { makeFormValues } from '../../../test/pieceFormValues';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import {
  applyPieceFormValues,
  buildWardrobeItem,
  toPieceFields,
  toPieceFormValues,
} from './pieceFormValues';

describe('toPieceFields', () => {
  it('nettoie les espaces et convertit le prix en nombre', () => {
    const fields = toPieceFields(makeFormValues({ title: '  Veste  ', price: '12.5' }));
    expect(fields).toMatchObject({ title: 'Veste', price: 12.5 });
  });

  it('met la marque à null quand elle est vide', () => {
    expect(toPieceFields(makeFormValues({ brand: '   ' })).brand).toBeNull();
  });

  it('met le prix à 0 quand il est vide', () => {
    expect(toPieceFields(makeFormValues({ price: '' })).price).toBe(0);
  });

  it('transforme les tags du formulaire en liste', () => {
    expect(toPieceFields(makeFormValues({ tags: 'Soirée, vacances' })).tags).toEqual([
      'soiree',
      'vacances',
    ]);
  });

  it('garde les couleurs principale et secondaire', () => {
    const fields = toPieceFields(
      makeFormValues({ color: PieceColor.Blue, secondaryColor: PieceColor.Beige }),
    );
    expect(fields).toMatchObject({ color: PieceColor.Blue, secondaryColor: PieceColor.Beige });
  });

  it('promeut la couleur secondaire en principale quand il n’y a pas de principale', () => {
    const fields = toPieceFields(makeFormValues({ color: null, secondaryColor: PieceColor.Beige }));
    expect(fields).toMatchObject({ color: PieceColor.Beige, secondaryColor: null });
  });

  it('ne garde pas de doublon entre les deux couleurs', () => {
    const fields = toPieceFields(
      makeFormValues({ color: PieceColor.Blue, secondaryColor: PieceColor.Blue }),
    );
    expect(fields).toMatchObject({ color: PieceColor.Blue, secondaryColor: null });
  });

  it("met la date d'achat à null quand elle est vide", () => {
    expect(toPieceFields(makeFormValues({ boughtOn: '' })).boughtOn).toBeNull();
    expect(toPieceFields(makeFormValues({ boughtOn: '2025-01-10' })).boughtOn).toBe('2025-01-10');
  });
});

describe('applyPieceFormValues', () => {
  it("garde l'id de la pièce", () => {
    const piece = makePiece({ id: 12 });
    const edited = applyPieceFormValues(piece, makeFormValues({ title: 'Autre nom' }));
    expect(edited).toMatchObject({ id: 12, title: 'Autre nom' });
  });
});

describe('buildWardrobeItem', () => {
  it('reprend le statut du formulaire, sans écrire de rangement', () => {
    const values = makeFormValues({ status: OwnershipStatus.Wanted });
    const item = buildWardrobeItem(makePiece(), values);
    expect(item).toMatchObject({ status: OwnershipStatus.Wanted, lastWornOn: null });
    expect(item).not.toHaveProperty('location');
  });

  it('conserve la date de dernier port quand on modifie une pièce', () => {
    const item = buildWardrobeItem(makePiece(), makeFormValues(), '2025-03-01');
    expect(item.lastWornOn).toBe('2025-03-01');
  });
});

describe('toPieceFormValues', () => {
  it("remplit le formulaire à partir d'une pièce de la garde-robe", () => {
    const item = makeWardrobeItem({ title: 'Chemise', brand: null, price: 45 });
    expect(toPieceFormValues(item)).toMatchObject({ title: 'Chemise', brand: '', price: '45' });
  });
});
