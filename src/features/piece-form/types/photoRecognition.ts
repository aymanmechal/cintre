import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { Season } from '../../../entities/piece/constants/seasons';

export interface PhotoRecognition {
  title: string;
  pieceType: PieceType | null;
  color: PieceColor | null;
  season: Season | null;
}
