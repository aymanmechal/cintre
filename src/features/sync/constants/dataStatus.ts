export enum LocalDataKind {
  Owned = 'owned',
  Wanted = 'wanted',
  Archived = 'archived',
  TrashedPieces = 'trashedPieces',
  Outfits = 'outfits',
  TrashedOutfits = 'trashedOutfits',
  WornDays = 'wornDays',
}

export const LOCAL_DATA_KINDS: readonly LocalDataKind[] = Object.values(LocalDataKind);

export const LOCAL_DATA_LABELS: Record<LocalDataKind, string> = {
  [LocalDataKind.Owned]: 'Pièces « Je l’ai »',
  [LocalDataKind.Wanted]: 'Envies',
  [LocalDataKind.Archived]: 'Pièces aux archives',
  [LocalDataKind.TrashedPieces]: 'Pièces dans la corbeille',
  [LocalDataKind.Outfits]: 'Tenues',
  [LocalDataKind.TrashedOutfits]: 'Tenues dans la corbeille',
  [LocalDataKind.WornDays]: 'Jours notés au calendrier',
};

export const PHOTO_COUNT_LABEL = 'Photos enregistrées';

export enum PersistRequest {
  Idle = 'idle',
  Granted = 'granted',
  Refused = 'refused',
}
