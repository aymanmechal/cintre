import { BatchImportWorkspace } from '../components/BatchImportWorkspace/BatchImportWorkspace';
import { useBatchImport } from '../hooks/useBatchImport';
import { formatPageTitle } from '../../../shared/utils/format';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';

const RECOGNITION_SUBTITLE =
  'Choisis tes photos : je remplis le nom, le type et la couleur de chaque pièce. Vérifie, puis ajoute tout d’un coup.';
const MANUAL_SUBTITLE =
  'Choisis tes photos, donne un nom à chaque pièce, puis ajoute tout d’un coup. Connecte-toi pour que les champs se remplissent seuls.';

export function AddPiecesPage() {
  const batch = useBatchImport();

  return (
    <section>
      <title>{formatPageTitle('Ajouter plusieurs pièces')}</title>
      <PageHeader
        title="Ajouter plusieurs pièces"
        subtitle={batch.isSignedIn ? RECOGNITION_SUBTITLE : MANUAL_SUBTITLE}
      />
      <BatchImportWorkspace batch={batch} />
    </section>
  );
}
