import { describe, expect, it } from 'vitest';
import { PieceType } from '../constants/categories';
import { PieceSubtype } from '../constants/subtypes';
import { makePiece } from '../../../test/factories';
import { guessPieceSubtype, subtypeOrGuess } from './subtypeGuess';

describe('guessPieceSubtype', () => {
  it.each([
    [PieceType.Tops, 'Maillot Barça domicile 24/25', PieceSubtype.FootballShirt],
    [PieceType.Tops, 'Pull col roulé gris', PieceSubtype.Sweater],
    [PieceType.Tops, 'Col roulé noir', PieceSubtype.Sweater],
    [PieceType.Tops, 'Tee-shirt blanc', PieceSubtype.TShirt],
    [PieceType.Tops, 'Sweat à capuche', PieceSubtype.Sweatshirt],
    [PieceType.Tops, 'Pull en jersey', PieceSubtype.Sweater],
    [PieceType.Tops, 'T-shirt manches longues blanc', PieceSubtype.Longsleeve],
    [PieceType.Tops, 'Longsleeve Carhartt', PieceSubtype.Longsleeve],
    [PieceType.Tops, 'Gilet en laine', PieceSubtype.Cardigan],
    [PieceType.Tops, 'Cardigan noir', PieceSubtype.Cardigan],
    [PieceType.Bottoms, 'Jean brut', PieceSubtype.Jeans],
    [PieceType.Bottoms, 'Short en jean', PieceSubtype.Shorts],
    [PieceType.Bottoms, 'Pantalon de jogging', PieceSubtype.Joggers],
    [PieceType.Shirts, 'Chemise manches courtes', PieceSubtype.ShortSleeveShirt],
    [PieceType.Jackets, 'Coupe-vent K-Way', PieceSubtype.Raincoat],
    [PieceType.Shoes, 'Nike Air Force 1', PieceSubtype.Sneakers],
    [PieceType.Shoes, 'Baskets blanches', PieceSubtype.Sneakers],
  ])('%s « %s » → %s', (pieceType, title, subtype) => {
    expect(guessPieceSubtype(pieceType, title)).toBe(subtype);
  });

  it('ne devine rien qui n’aille pas avec le type', () => {
    expect(guessPieceSubtype(PieceType.Tops, 'Short')).toBeNull();
    expect(guessPieceSubtype(PieceType.Jackets, 'Veste en jean')).toBeNull();
    expect(guessPieceSubtype(PieceType.Bags, 'Sac basket')).toBeNull();
  });

  it('ne prend que des mots entiers', () => {
    expect(guessPieceSubtype(PieceType.Tops, 'Teddy')).toBeNull();
    expect(guessPieceSubtype(PieceType.Bottoms, 'Shorty')).toBeNull();
  });

  it('garde la sous-catégorie choisie', () => {
    const piece = makePiece({ pieceType: PieceType.Tops, title: 'Maillot Barça' });
    expect(subtypeOrGuess(piece)).toBe(PieceSubtype.FootballShirt);
    expect(subtypeOrGuess({ ...piece, subtype: PieceSubtype.TShirt })).toBe(PieceSubtype.TShirt);
  });
});
