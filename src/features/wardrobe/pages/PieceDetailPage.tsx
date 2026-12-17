import { useParams } from 'react-router';
import { useWardrobeItem } from '../../../entities/piece/hooks/useWardrobeItem';
import { parseWardrobePieceId } from '../../../entities/piece/utils/pieceId';
import { formatPageTitle } from '../../../shared/utils/format';
import { BackToWardrobeLink } from '../components/PieceDetail/BackToWardrobeLink';
import { PieceDetail } from '../components/PieceDetail/PieceDetail';
import { PieceNotFound } from '../components/PieceDetail/PieceNotFound';

export function PieceDetailPage() {
  const { id } = useParams();
  const item = useWardrobeItem(parseWardrobePieceId(id));

  return (
    <section>
      <title>{formatPageTitle(item ? item.piece.title : 'Pièce introuvable')}</title>
      <BackToWardrobeLink />
      {item ? <PieceDetail item={item} /> : <PieceNotFound />}
    </section>
  );
}
