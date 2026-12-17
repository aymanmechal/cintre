import type { PieceType } from '../../../entities/piece/constants/categories';

export interface PiecePreviewData {
  title: string;
  hasTitle: boolean;
  brand: string;
  price: string;
  imageUrl: string;
  photoId: string | null;
  pieceType: PieceType;
}
