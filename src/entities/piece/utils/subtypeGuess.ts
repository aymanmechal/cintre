import type { PieceType } from '../constants/categories';
import {
  PIECE_SUBTYPE_KEYWORDS,
  PIECE_SUBTYPES_BY_TYPE,
  type PieceSubtype,
} from '../constants/subtypes';
import type { Piece } from '../types/piece';
import { normalizeForSearch } from '../../../shared/utils/text';

interface KeywordMatch {
  subtype: PieceSubtype;
  index: number;
  length: number;
}

function toWords(text: string): string {
  return ` ${normalizeForSearch(text)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;
}

function findKeyword(words: string, keyword: string): number {
  const pattern = toWords(keyword).trim().replaceAll(' ', '[sx]? ');
  return words.search(new RegExp(` ${pattern}[sx]? `));
}

// Le mot qui vient le plus tôt dans le nom l'emporte : « Short en jean » est un short.
export function guessPieceSubtype(pieceType: PieceType, title: string): PieceSubtype | null {
  const words = toWords(title);
  const matches: KeywordMatch[] = PIECE_SUBTYPES_BY_TYPE[pieceType].flatMap((subtype) =>
    PIECE_SUBTYPE_KEYWORDS[subtype].map((keyword) => ({
      subtype,
      index: findKeyword(words, keyword),
      length: keyword.length,
    })),
  );
  const [best] = matches
    .filter(({ index }) => index >= 0)
    .toSorted((first, second) => first.index - second.index || second.length - first.length);
  return best?.subtype ?? null;
}

export function subtypeOrGuess({ pieceType, subtype, title }: Piece): PieceSubtype | null {
  return subtype ?? guessPieceSubtype(pieceType, title);
}
