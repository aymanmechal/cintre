import { PlusIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FormFeedback } from '../../../../shared/ui/FormFeedback/FormFeedback';
import { FeedbackTone } from '../../../../shared/ui/FormFeedback/feedbackTone';
import {
  BATCH_PICK_NOTICE_MESSAGES,
  INCOMPLETE_BATCH_MESSAGE,
  RECOGNITION_STOP_MESSAGES,
} from '../../constants/batchImport';
import type { BatchImportState } from '../../hooks/useBatchImport';
import { formatAddPiecesLabel, isBatchPieceComplete } from '../../utils/batchImport';
import { BatchPhotoPicker } from '../BatchPhotoPicker/BatchPhotoPicker';
import { BatchPieceCard } from '../BatchPieceCard/BatchPieceCard';
import styles from './BatchImportWorkspace.module.css';

const BUSY_HINT = 'Je prépare tes photos, une par une. Tu peux déjà corriger les champs.';

interface BatchImportWorkspaceProps {
  batch: BatchImportState;
}

export function BatchImportWorkspace({ batch }: BatchImportWorkspaceProps) {
  const { pieces } = batch;
  const isIncomplete = batch.hasTriedToSubmit && !pieces.every(isBatchPieceComplete);

  return (
    <div className={styles.workspace}>
      {batch.canPickMore && (
        <BatchPhotoPicker
          isFirstPick={pieces.length === 0}
          isDisabled={batch.isBusy}
          onPick={batch.pickPhotos}
        />
      )}
      {batch.pickNotice && (
        <FormFeedback tone={FeedbackTone.Error}>
          {BATCH_PICK_NOTICE_MESSAGES[batch.pickNotice]}
        </FormFeedback>
      )}
      {batch.recognitionStop && (
        <FormFeedback tone={FeedbackTone.Error}>
          {RECOGNITION_STOP_MESSAGES[batch.recognitionStop]}
        </FormFeedback>
      )}
      {pieces.length > 0 && (
        <>
          <ol className={styles.list}>
            {pieces.map((piece, index) => (
              <BatchPieceCard
                key={piece.key}
                piece={piece}
                position={index + 1}
                shouldShowErrors={batch.hasTriedToSubmit}
                onChange={batch.changeField}
                onRemove={batch.removePiece}
              />
            ))}
          </ol>
          <div className={styles.footer}>
            {isIncomplete && (
              <FormFeedback tone={FeedbackTone.Error}>{INCOMPLETE_BATCH_MESSAGE}</FormFeedback>
            )}
            {batch.isBusy && (
              <p className={styles.hint} role="status">
                {BUSY_HINT}
              </p>
            )}
            <Button
              variant={ButtonVariant.Primary}
              size={ButtonSize.Large}
              disabled={batch.isBusy}
              onClick={batch.addPieces}
            >
              <PlusIcon aria-hidden="true" />
              {formatAddPiecesLabel(pieces.length)}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
