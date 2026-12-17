import { CoatHangerIcon } from '@phosphor-icons/react';
import { EmptyState } from '../../../../shared/ui/EmptyState/EmptyState';

export function NoOutfits() {
  return (
    <EmptyState
      icon={CoatHangerIcon}
      title="Aucune tenue pour l’instant"
      message="Choisis au moins deux pièces dans l’onglet Créer pour faire ta première tenue."
    />
  );
}
