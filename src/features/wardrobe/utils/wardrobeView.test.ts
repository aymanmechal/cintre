import { describe, expect, it } from 'vitest';
import { PieceColor } from '../../../entities/piece/constants/colors';
import { Season } from '../../../entities/piece/constants/seasons';
import { PieceType } from '../../../entities/piece/constants/categories';
import { makeWardrobeItem } from '../../../test/factories';
import { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { INITIAL_WARDROBE_VIEW, WardrobeSortOrder } from '../constants/wardrobeView';
import type { WardrobeView } from '../types/wardrobeView';
import {
  countActiveFilters,
  hasActiveFilters,
  initialWardrobeView,
  selectWardrobeItems,
  toWardrobeSortOrder,
} from './wardrobeView';
import { matchesSearch } from '../../../entities/piece/utils/pieceSearch';

const SHIRT = makeWardrobeItem({ id: 1, title: 'Chemise', price: 80 });
const SHOES = makeWardrobeItem(
  { id: 2, title: 'Baskets', pieceType: PieceType.Shoes, price: 150 },
  { lastWornOn: '2025-01-01' },
);
const BAG = makeWardrobeItem(
  { id: 3, title: 'Sac', pieceType: PieceType.Bags, price: 20 },
  { lastWornOn: '2025-02-01' },
);
const WISH = makeWardrobeItem({ id: 4 }, { status: OwnershipStatus.Wanted });
const ITEMS = [SHIRT, SHOES, BAG, WISH];

function view(changes: Partial<WardrobeView>): WardrobeView {
  return { ...INITIAL_WARDROBE_VIEW, ...changes };
}

function titles(view: WardrobeView): string[] {
  return selectWardrobeItems(ITEMS, view).map((item) => item.piece.title);
}

describe('selectWardrobeItems', () => {
  it('ne garde que les pièces du statut demandé', () => {
    expect(titles(view({ status: OwnershipStatus.Owned }))).not.toContain(WISH.piece.title);
    expect(selectWardrobeItems(ITEMS, view({ status: OwnershipStatus.Wanted }))).toEqual([WISH]);
  });

  it('filtre par type', () => {
    expect(titles(view({ pieceTypes: [PieceType.Shoes] }))).toEqual(['Baskets']);
  });

  it('garde les pièces de plusieurs types cochés (OU)', () => {
    expect(titles(view({ pieceTypes: [PieceType.Shoes, PieceType.Bags] })).sort()).toEqual([
      'Baskets',
      'Sac',
    ]);
  });

  it('ne filtre pas par type quand aucun type n’est coché', () => {
    expect(titles(view({ pieceTypes: [] }))).toHaveLength(3);
  });

  it('trie par ajout récent (dernier ajout en premier)', () => {
    expect(titles(view({ sortOrder: WardrobeSortOrder.Recent }))).toEqual([
      'Sac',
      'Baskets',
      'Chemise',
    ]);
  });

  it('trie par nom, par prix croissant et décroissant', () => {
    expect(titles(view({ sortOrder: WardrobeSortOrder.NameAscending }))).toEqual([
      'Baskets',
      'Chemise',
      'Sac',
    ]);
    expect(titles(view({ sortOrder: WardrobeSortOrder.PriceAscending }))).toEqual([
      'Sac',
      'Chemise',
      'Baskets',
    ]);
    expect(titles(view({ sortOrder: WardrobeSortOrder.PriceDescending }))).toEqual([
      'Baskets',
      'Chemise',
      'Sac',
    ]);
  });

  it("met les plus oubliées d'abord", () => {
    expect(titles(view({ sortOrder: WardrobeSortOrder.LeastRecentlyWorn }))).toEqual([
      'Chemise',
      'Baskets',
      'Sac',
    ]);
  });

  it('renvoie une liste vide quand rien ne correspond', () => {
    expect(selectWardrobeItems([], view({}))).toEqual([]);
  });
});

describe('vue par défaut', () => {
  it('trie par ajout récent, sans filtre', () => {
    expect(INITIAL_WARDROBE_VIEW.sortOrder).toBe(WardrobeSortOrder.Recent);
    expect(hasActiveFilters(INITIAL_WARDROBE_VIEW)).toBe(false);
  });
});

describe('conversion de valeurs de select', () => {
  it('reconnaît les tris valides, sinon valeur de secours', () => {
    expect(toWardrobeSortOrder('nom')).toBe(WardrobeSortOrder.NameAscending);
    expect(toWardrobeSortOrder('?')).toBe(WardrobeSortOrder.Recent);
  });
});

describe('selectWardrobeItems : recherche et filtres', () => {
  const RED_SCARF = makeWardrobeItem({
    id: 10,
    title: 'Écharpe',
    brand: 'Zara',
    color: PieceColor.Red,
    season: Season.Winter,
    tags: ['noel'],
    isFavorite: true,
  });
  const BLUE_TEE = makeWardrobeItem({
    id: 11,
    title: 'T-shirt',
    color: PieceColor.Blue,
    season: Season.Summer,
  });
  const PIECES = [RED_SCARF, BLUE_TEE];

  function titlesOf(changes: Partial<WardrobeView>): string[] {
    return selectWardrobeItems(PIECES, view(changes)).map((item) => item.piece.title);
  }

  it('cherche dans le nom, la marque et les tags sans tenir compte des accents', () => {
    expect(titlesOf({ search: 'echarpe' })).toEqual(['Écharpe']);
    expect(titlesOf({ search: 'zara' })).toEqual(['Écharpe']);
    expect(titlesOf({ search: 'NOEL' })).toEqual(['Écharpe']);
    expect(titlesOf({ search: 'introuvable' })).toEqual([]);
  });

  it('filtre par couleur, saison, tag et favoris', () => {
    expect(titlesOf({ colors: [PieceColor.Blue] })).toEqual(['T-shirt']);
    expect(titlesOf({ season: Season.Winter })).toEqual(['Écharpe']);
    expect(titlesOf({ tag: 'noel' })).toEqual(['Écharpe']);
    expect(titlesOf({ onlyFavorites: true })).toEqual(['Écharpe']);
  });

  it('ne garde que les pièces disponibles', () => {
    const dirty = makeWardrobeItem({ id: 12, title: 'Sale' }, { availability: Availability.Dirty });
    const visibleItems = selectWardrobeItems([dirty, BLUE_TEE], view({ onlyAvailable: true }));
    expect(visibleItems.map((item) => item.piece.title)).toEqual(['T-shirt']);
  });

  it('combine plusieurs filtres', () => {
    expect(titlesOf({ colors: [PieceColor.Blue], onlyFavorites: true })).toEqual([]);
  });

  it('garde les pièces de plusieurs couleurs cochées (OU)', () => {
    expect(titlesOf({ colors: [PieceColor.Blue, PieceColor.Red] }).sort()).toEqual([
      'T-shirt',
      'Écharpe',
    ]);
  });

  it('garde une pièce dont la couleur secondaire est cochée', () => {
    const striped = makeWardrobeItem({
      id: 14,
      title: 'Rayé',
      color: PieceColor.White,
      secondaryColor: PieceColor.Blue,
    });
    const visibleItems = selectWardrobeItems(
      [striped, RED_SCARF],
      view({ colors: [PieceColor.Blue] }),
    );
    expect(visibleItems.map((item) => item.piece.title)).toEqual(['Rayé']);
  });

  it('garde une pièce dont la principale OU la secondaire est cochée', () => {
    const striped = makeWardrobeItem({
      id: 14,
      title: 'Rayé',
      color: PieceColor.White,
      secondaryColor: PieceColor.Blue,
    });
    const titles = selectWardrobeItems(
      [striped, RED_SCARF, BLUE_TEE],
      view({ colors: [PieceColor.White, PieceColor.Red] }),
    ).map((item) => item.piece.title);
    expect(titles.sort()).toEqual(['Rayé', 'Écharpe']);
  });

  it('ignore une pièce sans aucune des couleurs cochées, même avec une secondaire', () => {
    const striped = makeWardrobeItem({
      id: 14,
      title: 'Rayé',
      color: PieceColor.White,
      secondaryColor: PieceColor.Blue,
    });
    const visibleItems = selectWardrobeItems([striped], view({ colors: [PieceColor.Green] }));
    expect(visibleItems).toEqual([]);
  });

  it('garde une pièce sans couleur principale mais avec une secondaire cochée', () => {
    const onlySecondary = makeWardrobeItem({
      id: 15,
      title: 'Seconde',
      color: null,
      secondaryColor: PieceColor.Red,
    });
    const visibleItems = selectWardrobeItems([onlySecondary], view({ colors: [PieceColor.Red] }));
    expect(visibleItems).toHaveLength(1);
  });

  it('ne filtre pas par couleur quand aucune couleur n’est cochée', () => {
    expect(titlesOf({ colors: [] })).toHaveLength(2);
  });

  it('ignore une pièce sans couleur dès qu’une couleur est cochée', () => {
    const plain = makeWardrobeItem({ id: 13, title: 'Neutre', color: null });
    const visibleItems = selectWardrobeItems(
      [plain, BLUE_TEE],
      view({ colors: [PieceColor.Blue] }),
    );
    expect(visibleItems.map((item) => item.piece.title)).toEqual(['T-shirt']);
  });

  it('sait si un filtre est actif', () => {
    expect(hasActiveFilters(INITIAL_WARDROBE_VIEW)).toBe(false);
    expect(hasActiveFilters({ ...INITIAL_WARDROBE_VIEW, search: ' a ' })).toBe(true);
    expect(hasActiveFilters({ ...INITIAL_WARDROBE_VIEW, onlyFavorites: true })).toBe(true);
  });

  it('compte les types et les couleurs cochés comme des filtres actifs', () => {
    expect(hasActiveFilters({ ...INITIAL_WARDROBE_VIEW, pieceTypes: [PieceType.Bags] })).toBe(true);
    expect(hasActiveFilters({ ...INITIAL_WARDROBE_VIEW, colors: [PieceColor.Red] })).toBe(true);
  });
});

describe('selectWardrobeItems : ET entre les filtres', () => {
  const BLUE_SHIRT = makeWardrobeItem({ id: 20, title: 'Chemise bleue', color: PieceColor.Blue });
  const RED_SHIRT = makeWardrobeItem({ id: 21, title: 'Chemise rouge', color: PieceColor.Red });
  const BLUE_SHOES = makeWardrobeItem({
    id: 22,
    title: 'Baskets bleues',
    pieceType: PieceType.Shoes,
    color: PieceColor.Blue,
  });
  const GREEN_SHOES = makeWardrobeItem({
    id: 23,
    title: 'Baskets vertes',
    pieceType: PieceType.Shoes,
    color: PieceColor.Green,
  });
  const PIECES = [BLUE_SHIRT, RED_SHIRT, BLUE_SHOES, GREEN_SHOES];

  function titlesOf(changes: Partial<WardrobeView>): string[] {
    return selectWardrobeItems(PIECES, view(changes))
      .map((item) => item.piece.title)
      .sort();
  }

  it('exige un type coché ET une couleur cochée', () => {
    expect(
      titlesOf({
        pieceTypes: [PieceType.Shirts, PieceType.Shoes],
        colors: [PieceColor.Blue, PieceColor.Green],
      }),
    ).toEqual(['Baskets bleues', 'Baskets vertes', 'Chemise bleue']);
  });

  it('croise un type et plusieurs couleurs', () => {
    expect(
      titlesOf({ pieceTypes: [PieceType.Shirts], colors: [PieceColor.Blue, PieceColor.Red] }),
    ).toEqual(['Chemise bleue', 'Chemise rouge']);
  });

  it('croise types, couleurs et recherche', () => {
    expect(
      titlesOf({
        pieceTypes: [PieceType.Shoes],
        colors: [PieceColor.Blue, PieceColor.Green],
        search: 'vertes',
      }),
    ).toEqual(['Baskets vertes']);
  });

  it('ne renvoie rien quand types et couleurs ne se rencontrent pas', () => {
    expect(titlesOf({ pieceTypes: [PieceType.Shirts], colors: [PieceColor.Green] })).toEqual([]);
  });
});

describe('countActiveFilters', () => {
  it('vaut 0 sans filtre', () => {
    expect(countActiveFilters(INITIAL_WARDROBE_VIEW)).toBe(0);
  });

  it('compte les couleurs pour 1, quel que soit leur nombre', () => {
    expect(countActiveFilters({ ...INITIAL_WARDROBE_VIEW, colors: [PieceColor.Red] })).toBe(1);
    expect(
      countActiveFilters({
        ...INITIAL_WARDROBE_VIEW,
        colors: [PieceColor.Red, PieceColor.Blue, PieceColor.Green],
      }),
    ).toBe(1);
  });

  it('compte la saison, le tag, les favoris et les disponibles', () => {
    expect(countActiveFilters({ ...INITIAL_WARDROBE_VIEW, season: Season.Winter })).toBe(1);
    expect(countActiveFilters({ ...INITIAL_WARDROBE_VIEW, tag: 'noel' })).toBe(1);
    expect(countActiveFilters({ ...INITIAL_WARDROBE_VIEW, onlyFavorites: true })).toBe(1);
    expect(countActiveFilters({ ...INITIAL_WARDROBE_VIEW, onlyAvailable: true })).toBe(1);
  });

  it('additionne tous les filtres du panneau', () => {
    expect(
      countActiveFilters({
        ...INITIAL_WARDROBE_VIEW,
        colors: [PieceColor.Red, PieceColor.Blue],
        season: Season.Summer,
        tag: 'noel',
        onlyFavorites: true,
        onlyAvailable: true,
      }),
    ).toBe(5);
  });

  it('ne compte ni la recherche ni les types', () => {
    expect(
      countActiveFilters({
        ...INITIAL_WARDROBE_VIEW,
        search: 'chemise',
        pieceTypes: [PieceType.Shirts, PieceType.Shoes],
      }),
    ).toBe(0);
  });
});

describe('matchesSearch', () => {
  const BLUE_BAG = makeWardrobeItem({
    id: 30,
    title: 'Besace',
    brand: 'Longchamp',
    size: 'M',
    pieceType: PieceType.Bags,
    color: PieceColor.Blue,
    tags: ['voyage'],
  });
  const PLAIN = makeWardrobeItem({ id: 31, title: 'Anonyme', color: null });

  it('trouve par le libellé de la couleur, sans tenir compte de la casse', () => {
    expect(matchesSearch(BLUE_BAG, 'bleu')).toBe(true);
    expect(matchesSearch(BLUE_BAG, 'BLEU')).toBe(true);
    expect(matchesSearch(BLUE_BAG, 'rouge')).toBe(false);
  });

  it('trouve par le libellé de la couleur secondaire', () => {
    const striped = makeWardrobeItem({
      title: 'Rayé',
      color: PieceColor.White,
      secondaryColor: PieceColor.Burgundy,
    });
    expect(matchesSearch(striped, 'bordeaux')).toBe(true);
    expect(matchesSearch(striped, 'blanc')).toBe(true);
    expect(matchesSearch(striped, 'rouge')).toBe(false);
  });

  it('trouve une couleur à plusieurs mots ou accentuée', () => {
    const navy = makeWardrobeItem({ color: PieceColor.Navy, secondaryColor: PieceColor.Cream });
    expect(matchesSearch(navy, 'bleu marine')).toBe(true);
    expect(matchesSearch(navy, 'creme')).toBe(true);
  });

  it('trouve par le libellé du type de pièce', () => {
    expect(matchesSearch(BLUE_BAG, 'sacs')).toBe(true);
    expect(matchesSearch(BLUE_BAG, 'chaussures')).toBe(false);
  });

  it('ignore les accents dans le libellé du type et de la couleur', () => {
    const jacket = makeWardrobeItem({ title: 'Veste', pieceType: PieceType.Jackets });
    expect(matchesSearch(jacket, 'VÉSTES')).toBe(true);
    expect(matchesSearch(jacket, 'vestes')).toBe(true);
  });

  it('cherche toujours dans le titre, la marque, la taille et les tags', () => {
    expect(matchesSearch(BLUE_BAG, 'besace')).toBe(true);
    expect(matchesSearch(BLUE_BAG, 'longchamp')).toBe(true);
    expect(matchesSearch(BLUE_BAG, 'voyage')).toBe(true);
    expect(matchesSearch(makeWardrobeItem({ size: 'XL' }), 'xl')).toBe(true);
  });

  it('accepte une recherche vide', () => {
    expect(matchesSearch(PLAIN, '')).toBe(true);
    expect(matchesSearch(PLAIN, '   ')).toBe(true);
  });

  it('ne plante pas pour une pièce sans couleur', () => {
    expect(matchesSearch(PLAIN, 'bleu')).toBe(false);
  });
});

describe('initialWardrobeView', () => {
  it('préselectionne le type lu dans l’URL', () => {
    expect(initialWardrobeView('chaussures').pieceTypes).toEqual([PieceType.Shoes]);
  });

  it('ignore un type absent ou inconnu', () => {
    expect(initialWardrobeView(null)).toEqual(INITIAL_WARDROBE_VIEW);
    expect(initialWardrobeView('inconnu')).toEqual(INITIAL_WARDROBE_VIEW);
  });
});
