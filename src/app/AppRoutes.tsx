import { Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { AppFeature } from '../shared/constants/features';
import { FeatureRoute } from './FeatureRoute';
import { AccountStatusBadge } from '../features/auth/components/AccountStatusBadge/AccountStatusBadge';
import { HomePage } from '../features/home/pages/HomePage';
import { SnapshotRecovery } from '../features/sync/components/SnapshotRecovery/SnapshotRecovery';
import { SyncStatusText } from '../features/sync/components/SyncStatusText/SyncStatusText';
import { ROUTES } from '../shared/routes';
import { Layout } from './layout/Layout/Layout';
import { NotFoundPage } from './pages/NotFoundPage';
import { PageLoading } from './pages/PageLoading';
import { lazyPage } from './lazyPage';

const AccountPage = lazyPage(() => import('../features/auth/pages/AccountPage'), 'AccountPage');
const ArchivePage = lazyPage(() => import('../features/archive/pages/ArchivePage'), 'ArchivePage');
const BackupPage = lazyPage(() => import('../features/backup/pages/BackupPage'), 'BackupPage');
const DataStatusPage = lazyPage(
  () => import('../features/sync/pages/DataStatusPage'),
  'DataStatusPage',
);
const CalendarPage = lazyPage(
  () => import('../features/calendar/pages/CalendarPage'),
  'CalendarPage',
);
const CompatibilityPage = lazyPage(
  () => import('../features/compatibility/pages/CompatibilityPage'),
  'CompatibilityPage',
);
const MePage = lazyPage(() => import('../features/me/pages/MePage'), 'MePage');
const LookbookPage = lazyPage(
  () => import('../features/lookbook/pages/LookbookPage'),
  'LookbookPage',
);
const ColorIdeasPage = lazyPage(
  () => import('../features/outfits/pages/ColorIdeasPage'),
  'ColorIdeasPage',
);
const OutfitIdeasPage = lazyPage(
  () => import('../features/outfits/pages/OutfitIdeasPage'),
  'OutfitIdeasPage',
);
const OutfitsPage = lazyPage(() => import('../features/outfits/pages/OutfitsPage'), 'OutfitsPage');
const AddPiecePage = lazyPage(
  () => import('../features/piece-form/pages/AddPiecePage'),
  'AddPiecePage',
);
const AddPiecesPage = lazyPage(
  () => import('../features/piece-form/pages/AddPiecesPage'),
  'AddPiecesPage',
);
const EditPiecePage = lazyPage(
  () => import('../features/piece-form/pages/EditPiecePage'),
  'EditPiecePage',
);
const SharedOutfitPage = lazyPage(
  () => import('../features/sharing/pages/SharedOutfitPage'),
  'SharedOutfitPage',
);
const StyleProfilePage = lazyPage(
  () => import('../features/profile/pages/StyleProfilePage'),
  'StyleProfilePage',
);
const ShopsPage = lazyPage(() => import('../features/shops/pages/ShopsPage'), 'ShopsPage');
const StylistPage = lazyPage(() => import('../features/stylist/pages/StylistPage'), 'StylistPage');
const SuitcasePage = lazyPage(
  () => import('../features/suitcase/pages/SuitcasePage'),
  'SuitcasePage',
);
const StatsPage = lazyPage(() => import('../features/stats/pages/StatsPage'), 'StatsPage');
const TrashPage = lazyPage(() => import('../features/trash/pages/TrashPage'), 'TrashPage');
const WrappedPage = lazyPage(() => import('../features/wrapped/pages/WrappedPage'), 'WrappedPage');
const PieceDetailPage = lazyPage(
  () => import('../features/wardrobe/pages/PieceDetailPage'),
  'PieceDetailPage',
);
const WardrobePage = lazyPage(
  () => import('../features/wardrobe/pages/WardrobePage'),
  'WardrobePage',
);

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path={ROUTES.sharedOutfit} element={<SharedOutfitPage />} />
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path={ROUTES.catalog} element={<ShopsPage />} />
          <Route path={ROUTES.wardrobe} element={<WardrobePage />} />
          <Route path={ROUTES.addPiece} element={<AddPiecePage />} />
          <Route path={ROUTES.addPieces} element={<AddPiecesPage />} />
          <Route path={ROUTES.piece} element={<PieceDetailPage />} />
          <Route path={ROUTES.editPiece} element={<EditPiecePage />} />
          <Route path={ROUTES.outfits} element={<OutfitsPage />} />
          <Route path={ROUTES.outfitIdeas} element={<OutfitIdeasPage />} />
          <Route path={ROUTES.colorIdeas} element={<ColorIdeasPage />} />
          <Route path={ROUTES.calendar} element={<CalendarPage />} />
          <Route path={ROUTES.archive} element={<ArchivePage />} />
          <Route path={ROUTES.trash} element={<TrashPage />} />
          <Route
            path={ROUTES.backup}
            element={
              <FeatureRoute feature={AppFeature.Backup}>
                <BackupPage />
              </FeatureRoute>
            }
          />
          <Route path={ROUTES.stats} element={<StatsPage />} />
          <Route
            path={ROUTES.suitcase}
            element={
              <FeatureRoute feature={AppFeature.Suitcase}>
                <SuitcasePage />
              </FeatureRoute>
            }
          />
          <Route path={ROUTES.wrapped} element={<WrappedPage />} />
          <Route path={ROUTES.lookbook} element={<LookbookPage />} />
          <Route
            path={ROUTES.compatibility}
            element={
              <FeatureRoute feature={AppFeature.Compatibility}>
                <CompatibilityPage />
              </FeatureRoute>
            }
          />
          <Route
            path={ROUTES.stylist}
            element={
              <FeatureRoute feature={AppFeature.Stylist}>
                <StylistPage />
              </FeatureRoute>
            }
          />
          <Route path={ROUTES.styleProfile} element={<StyleProfilePage />} />
          <Route
            path={ROUTES.account}
            element={
              <AccountPage
                syncStatus={<SyncStatusText />}
                snapshotRecovery={<SnapshotRecovery />}
              />
            }
          />
          <Route path={ROUTES.dataStatus} element={<DataStatusPage />} />
          <Route path={ROUTES.me} element={<MePage accountStatus={<AccountStatusBadge />} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
