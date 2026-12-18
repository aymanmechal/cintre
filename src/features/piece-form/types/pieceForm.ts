import type { Icon } from '@phosphor-icons/react';
import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { Season } from '../../../entities/piece/constants/seasons';
import type { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import type { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';

export interface PieceFormValues {
  title: string;
  brand: string;
  pieceType: PieceType;
  subtype: PieceSubtype | null;
  price: string;
  imageUrl: string;
  photoId: string | null;
  extraPhotoIds: string[];
  status: OwnershipStatus;
  availability: Availability;
  color: PieceColor | null;
  secondaryColor: PieceColor | null;
  season: Season | null;
  size: string;
  material: string;
  boughtOn: string;
  productUrl: string;
  tags: string;
}

export type PieceFormErrors = Partial<Record<keyof PieceFormValues, string>>;

export type ChangePieceFormField = <Field extends keyof PieceFormValues>(
  field: Field,
  value: PieceFormValues[Field],
) => void;

export interface PieceFormLabels {
  submit: string;
  submitIcon: Icon;
  submitting: string;
  success: string;
  error: string;
}
