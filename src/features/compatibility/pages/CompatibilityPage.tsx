import { PuzzlePieceIcon } from '@phosphor-icons/react';
import { EssentialPieces } from '../components/EssentialPieces/EssentialPieces';
import { IsolatedPieces } from '../components/IsolatedPieces/IsolatedPieces';
import { PieceLinks } from '../components/PieceLinks/PieceLinks';
import { COMPATIBILITY_EMPTY_MESSAGE } from '../constants/compatibility';
import { useCompatibility } from '../hooks/useCompatibility';
import { ROUTES } from '../../../shared/routes';
import { ButtonLink } from '../../../shared/ui/Button/ButtonLink';
import { EmptyState } from '../../../shared/ui/EmptyState/EmptyState';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import styles from './CompatibilityPage.module.css';

export function CompatibilityPage() {
  const compatibility = useCompatibility();

  return (
    <section>
      <title>{formatPageTitle('Mes associations')}</title>
      <PageHeader
        title="Mes associations"
        subtitle="Les pièces qui vont avec tout, et celles qui restent seules."
      />
      {compatibility.chosenNode === null ? (
        <EmptyState
          icon={PuzzlePieceIcon}
          title="Pas encore d’association"
          message={COMPATIBILITY_EMPTY_MESSAGE}
          action={<ButtonLink to={ROUTES.addPiece}>Ajouter une pièce</ButtonLink>}
        />
      ) : (
        <div className={styles.content}>
          <div className={styles.columns}>
            {compatibility.essentialNodes.length > 0 && (
              <EssentialPieces
                nodes={compatibility.essentialNodes}
                chosenNode={compatibility.chosenNode}
                onChoose={compatibility.choosePiece}
              />
            )}
            <PieceLinks
              nodes={compatibility.nodes}
              chosenNode={compatibility.chosenNode}
              onChoose={compatibility.choosePiece}
            />
          </div>
          <IsolatedPieces nodes={compatibility.isolatedNodes} />
        </div>
      )}
    </section>
  );
}
