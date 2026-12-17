import { CompassIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../shared/routes';
import { ButtonLink } from '../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../shared/ui/EmptyState/EmptyState';
import { formatPageTitle } from '../../shared/utils/format';

export function NotFoundPage() {
  return (
    <section>
      <title>{formatPageTitle('Page introuvable')}</title>
      <EmptyState
        icon={CompassIcon}
        headingLevel={1}
        title="Page introuvable"
        message="Cette page n’existe pas (ou plus)."
        action={<ButtonLink to={ROUTES.home}>Retour à l’accueil</ButtonLink>}
      />
    </section>
  );
}
