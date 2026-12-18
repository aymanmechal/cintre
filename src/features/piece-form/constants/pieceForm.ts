import { CheckIcon, PlusIcon } from '@phosphor-icons/react';
import { DEFAULT_PIECE_TYPE } from '../../../entities/piece/constants/categories';
import { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { PieceFormLabels, PieceFormValues } from '../types/pieceForm';

export enum SubmitStatus {
  Idle = 'idle',
  Submitting = 'submitting',
  Success = 'success',
  Error = 'error',
}

export const TITLE_MIN_LENGTH = 2;
export const TITLE_MAX_LENGTH = 80;
export const MAX_PRICE = 100_000;

export const INITIAL_PIECE_FORM_VALUES: PieceFormValues = {
  title: '',
  brand: '',
  pieceType: DEFAULT_PIECE_TYPE,
  subtype: null,
  price: '',
  imageUrl: '',
  photoId: null,
  extraPhotoIds: [],
  status: OwnershipStatus.Owned,
  availability: Availability.Available,
  color: null,
  secondaryColor: null,
  season: null,
  size: '',
  material: '',
  boughtOn: '',
  productUrl: '',
  tags: '',
};

export const VALIDATION_MESSAGES = {
  titleTooShort: `Le nom doit faire au moins ${TITLE_MIN_LENGTH} caractères.`,
  titleTooLong: `Le nom doit faire au plus ${TITLE_MAX_LENGTH} caractères.`,
  invalidPrice: `Le prix doit être un nombre entre 0 et ${MAX_PRICE}.`,
  invalidImageUrl: 'L’adresse de l’image doit commencer par http:// ou https://.',
  invalidProductUrl: 'Le lien doit commencer par http:// ou https://.',
} as const;

export const ADD_PIECE_FORM_LABELS: PieceFormLabels = {
  submit: 'Ajouter la pièce',
  submitIcon: PlusIcon,
  submitting: 'Ajout en cours…',
  success: 'Pièce ajoutée',
  error: 'Impossible d’ajouter la pièce. Vérifie ta connexion puis réessaie.',
};

export const EDIT_PIECE_FORM_LABELS: PieceFormLabels = {
  submit: 'Enregistrer',
  submitIcon: CheckIcon,
  submitting: 'Enregistrement…',
  success: 'Modifications enregistrées',
  error: 'Impossible d’enregistrer. Vérifie ta connexion puis réessaie.',
};

export const OWNERSHIP_STATUS_CHOICE_LABELS: Record<OwnershipStatus, string> = {
  [OwnershipStatus.Owned]: 'Je l’ai',
  [OwnershipStatus.Wanted]: 'J’en ai envie',
};

export const PREVIEW_TITLE_PLACEHOLDER = 'Nom de ta pièce';
