import { CoatHangerIcon } from '@phosphor-icons/react';
import { EmptyState } from '../../../../shared/ui/EmptyState/EmptyState';

export function NoOutfits() {
  return (
    <EmptyState
      icon={CoatHangerIcon}
      title="Aucune tenue pour l’instant"
      message="Choisis au moins deux pièces au-dessus pour créer ta première tenue."
    />
  );
}
