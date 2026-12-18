import { ImagesIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { PageHeader } from '../../../../shared/ui/PageHeader/PageHeader';

const DEFAULT_SUBTITLE = 'Décris ta pièce et range-la directement dans ta garde-robe.';
const SHARED_SUBTITLE = 'Article reçu ! Vérifie les infos, il sera rangé dans tes envies.';

interface AddPieceHeaderProps {
  isShared: boolean;
}

export function AddPieceHeader({ isShared }: AddPieceHeaderProps) {
  return (
    <PageHeader
      title="Ajouter une pièce"
      subtitle={isShared ? SHARED_SUBTITLE : DEFAULT_SUBTITLE}
      actions={
        !isShared && (
          <ButtonLink to={ROUTES.addPieces}>
            <ImagesIcon aria-hidden="true" />
            Ajouter plusieurs photos
          </ButtonLink>
        )
      }
    />
  );
}
