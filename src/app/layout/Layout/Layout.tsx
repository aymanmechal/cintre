import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { useSyncWornOutfits } from '../../../features/calendar/hooks/useSyncWornOutfits';
import { usePurgeOrphanPhotos } from '../../../features/wardrobe/hooks/usePurgeOrphanPhotos';
import { PageLoading } from '../../pages/PageLoading';
import { Footer } from '../Footer/Footer';
import { Header } from '../Header/Header';
import { SkipLink } from './SkipLink';
import { useScrollToTopOnNavigation } from './useScrollToTopOnNavigation';
import styles from './Layout.module.css';

const MAIN_CONTENT_ID = 'contenu';

export function Layout() {
  useSyncWornOutfits();
  usePurgeOrphanPhotos();
  useScrollToTopOnNavigation();

  return (
    <div className={styles.layout}>
      <SkipLink targetId={MAIN_CONTENT_ID} />
      <Header />
      <div className={styles.content}>
        <main id={MAIN_CONTENT_ID} className={styles.main} tabIndex={-1}>
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}
