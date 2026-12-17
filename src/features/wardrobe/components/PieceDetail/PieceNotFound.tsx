import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../../../shared/ui/EmptyState/EmptyState';

export function PieceNotFound() {
  return (
    <EmptyState
      icon={MagnifyingGlassIcon}
      title="Pièce introuvable"
      message="Cette pièce n’est pas (ou plus) dans ta garde-robe."
      action={<ButtonLink to={ROUTES.wardrobe}>Voir ma garde-robe</ButtonLink>}
      headingLevel={1}
    />
  );
}
