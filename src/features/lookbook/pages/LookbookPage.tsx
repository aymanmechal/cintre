import { BookOpenIcon } from '@phosphor-icons/react';
import { LookbookSpread } from '../components/LookbookSpread/LookbookSpread';
import { LOOKBOOK_EMPTY_MESSAGE } from '../constants/lookbook';
import { useLookbook } from '../hooks/useLookbook';
import { ROUTES } from '../../../shared/routes';
import { ButtonLink } from '../../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../../shared/ui/EmptyState/EmptyState';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { Pagination } from '../../../shared/ui/Pagination/Pagination';
import { formatPageTitle } from '../../../shared/utils/format';
import styles from './LookbookPage.module.css';

export function LookbookPage() {
  const lookbook = useLookbook();

  return (
    <section>
      <title>{formatPageTitle('Mon lookbook')}</title>
      <PageHeader title="Mon lookbook" subtitle="Feuillette tes tenues comme un magazine." />
      <div className={styles.content}>
        {lookbook.outfit === null ? (
          <EmptyState
            icon={BookOpenIcon}
            title="Pas encore de tenue"
            message={LOOKBOOK_EMPTY_MESSAGE}
            action={<ButtonLink to={ROUTES.outfits}>Créer une tenue</ButtonLink>}
          />
        ) : (
          <LookbookSpread outfit={lookbook.outfit} outfitItems={lookbook.outfitItems} />
        )}
        <Pagination
          page={lookbook.page}
          pageCount={lookbook.pageCount}
          onPrevious={lookbook.goToPreviousPage}
          onNext={lookbook.goToNextPage}
        />
      </div>
    </section>
  );
}
