import { CalendarBlankIcon } from '@phosphor-icons/react';
import { WrappedCards } from '../components/WrappedCards/WrappedCards';
import { WrappedPeriodSwitch } from '../components/WrappedPeriodSwitch/WrappedPeriodSwitch';
import { NOTHING_WORN_MESSAGE } from '../constants/wrapped';
import { useWrapped } from '../hooks/useWrapped';
import { hasWornAnything } from '../utils/wrapped';
import { EmptyWardrobe } from '../../../entities/piece/components/EmptyWardrobe/EmptyWardrobe';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import { ROUTES } from '../../../shared/routes';
import { ButtonLink } from '../../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../../shared/ui/EmptyState/EmptyState';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import styles from './WrappedPage.module.css';

export function WrappedPage() {
  const { items } = useWardrobe();
  const { period, wrapped, changePeriod } = useWrapped();

  return (
    <section>
      <title>{formatPageTitle('Mon bilan')}</title>
      <PageHeader title="Mon bilan" subtitle="Ton dressing en un coup d’œil, mois par mois." />
      {items.length === 0 && <EmptyWardrobe />}
      {items.length > 0 && (
        <div className={styles.content}>
          <WrappedPeriodSwitch period={period} onChange={changePeriod} />
          {hasWornAnything(wrapped) ? (
            <WrappedCards wrapped={wrapped} />
          ) : (
            <EmptyState
              icon={CalendarBlankIcon}
              title="Rien à compter pour l’instant"
              message={NOTHING_WORN_MESSAGE}
              action={<ButtonLink to={ROUTES.calendar}>Ouvrir le calendrier</ButtonLink>}
            />
          )}
        </div>
      )}
    </section>
  );
}
