import { describe, expect, it } from 'vitest';
import { makeFormValues } from '../../../test/pieceFormValues';
import { buildCustomPiece } from './customPiece';

describe('buildCustomPiece', () => {
  it('crée une pièce avec un id négatif', () => {
    const piece = buildCustomPiece(makeFormValues());
    expect(piece.id).toBeLessThan(0);
  });

  it('donne un id différent à des pièces créées à la suite', () => {
    const ids = [1, 2, 3].map(() => buildCustomPiece(makeFormValues()).id);
    expect(new Set(ids).size).toBe(3);
  });

  it('reprend les champs du formulaire', () => {
    expect(buildCustomPiece(makeFormValues({ title: 'Veste', size: 'M' }))).toMatchObject({
      title: 'Veste',
      size: 'M',
    });
  });
});
