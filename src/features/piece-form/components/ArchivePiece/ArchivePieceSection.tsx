import type { Piece } from '../../../../entities/piece/types/piece';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import {
  ARCHIVE_REASON_LABELS,
  ARCHIVE_REASONS,
} from '../../../../entities/piece/constants/wardrobe';
import { useArchivePiece } from '../../hooks/useArchivePiece';
import styles from './ArchivePieceSection.module.css';

interface ArchivePieceSectionProps {
  piece: Piece;
}

export function ArchivePieceSection({ piece }: ArchivePieceSectionProps) {
  const archivePiece = useArchivePiece(piece);

  return (
    <section className={styles.section} aria-labelledby="archive-piece-title">
      <h3 id="archive-piece-title" className={styles.title}>
        Elle ne t’appartient plus ?
      </h3>
      <p className={styles.message}>Range-la dans les archives pour garder une trace.</p>
      <div className={styles.actions}>
        {ARCHIVE_REASONS.map((reason) => (
          <Button key={reason} size={ButtonSize.Small} onClick={() => archivePiece(reason)}>
            {ARCHIVE_REASON_LABELS[reason]}
          </Button>
        ))}
      </div>
    </section>
  );
}
