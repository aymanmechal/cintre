import { TrashIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../shared/routes';
import { ButtonLink } from '../../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../../shared/ui/EmptyState/EmptyState';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import { TRASH_RETENTION_DAYS } from '../../../entities/piece/constants/wardrobe';
import { EmptyTrashSection } from '../components/EmptyTrashSection/EmptyTrashSection';
import { TrashedOutfitList } from '../components/TrashedOutfitList/TrashedOutfitList';
import { TrashList } from '../components/TrashList/TrashList';
import { useTrash } from '../hooks/useTrash';
import styles from './TrashPage.module.css';

export function TrashPage() {
  const trashState = useTrash();
  const hasPieces = trashState.trash.length > 0;
  const hasOutfits = trashState.outfitTrash.length > 0;
  const isEmpty = !hasPieces && !hasOutfits;

  return (
    <section>
      <title>{formatPageTitle('Corbeille')}</title>
      <PageHeader
        title="Corbeille"
        subtitle={`Les pièces et les tenues retirées restent ici ${TRASH_RETENTION_DAYS} jours, le temps de changer d’avis.`}
        actions={
          !isEmpty && (
            <EmptyTrashSection
              isDialogOpen={trashState.isEmptyDialogOpen}
              onOpen={trashState.openEmptyDialog}
              onCancel={trashState.closeEmptyDialog}
              onConfirm={trashState.confirmEmptyTrash}
            />
          )
        }
      />
      {isEmpty && (
        <EmptyState
          icon={TrashIcon}
          title="Corbeille vide"
          message="Rien à restaurer pour l’instant."
          action={<ButtonLink to={ROUTES.wardrobe}>Retour à ma garde-robe</ButtonLink>}
        />
      )}
      {hasPieces && (
        <section className={styles.section}>
          <h2 className={styles.title}>Pièces</h2>
          <TrashList
            trash={trashState.trash}
            today={trashState.today}
            onRestore={trashState.restorePiece}
          />
        </section>
      )}
      {hasOutfits && (
        <section className={styles.section}>
          <h2 className={styles.title}>Tenues</h2>
          <TrashedOutfitList
            trash={trashState.outfitTrash}
            today={trashState.today}
            onRestore={trashState.restoreOutfit}
          />
        </section>
      )}
    </section>
  );
}
