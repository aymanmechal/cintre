import { TrashIcon } from '@phosphor-icons/react';
import { memo } from 'react';
import { PIECE_TYPE_OPTIONS } from '../../../../entities/piece/constants/pieceTypeOptions';
import { toPieceType } from '../../../../entities/piece/utils/categories';
import { toPieceColor } from '../../../../entities/piece/utils/colors';
import { toPieceSubtype } from '../../../../entities/piece/utils/subtypes';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { FieldLayout } from '../../../../shared/ui/Form/fieldLayout';
import { SelectField } from '../../../../shared/ui/Form/SelectField';
import { TextField } from '../../../../shared/ui/Form/TextField';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { IconButtonTone } from '../../../../shared/ui/IconButton/iconButtonTone';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import {
  BATCH_COLOR_OPTIONS,
  BATCH_PIECE_STATUS_LABELS,
  BATCH_PIECE_STATUS_TONES,
} from '../../constants/batchImport';
import type { ChangeBatchPieceField } from '../../hooks/useBatchImport';
import type { BatchPiece } from '../../types/batchImport';
import { toBatchPieceStatus } from '../../utils/batchImport';
import { validatePieceForm } from '../../utils/pieceFormValidation';
import { StatusToggle } from '../StatusToggle/StatusToggle';
import { SubtypeField } from '../SubtypeField/SubtypeField';
import styles from './BatchPieceCard.module.css';

interface BatchPieceCardProps {
  piece: BatchPiece;
  position: number;
  shouldShowErrors: boolean;
  onChange: ChangeBatchPieceField;
  onRemove: (key: string) => void;
}

export const BatchPieceCard = memo(function BatchPieceCard({
  piece,
  position,
  shouldShowErrors,
  onChange,
  onRemove,
}: BatchPieceCardProps) {
  const { key, values } = piece;
  const status = toBatchPieceStatus(piece);
  const titleError = shouldShowErrors ? validatePieceForm(values).title : undefined;

  return (
    <li className={styles.card} aria-label={`Photo ${position}`}>
      <div className={styles.top}>
        <div className={styles.thumb}>
          <PieceImage imageUrl="" photoId={values.photoId} />
        </div>
        <div className={styles.main}>
          <div className={styles.head}>
            <Badge
              label={BATCH_PIECE_STATUS_LABELS[status]}
              tone={BATCH_PIECE_STATUS_TONES[status]}
            />
            <IconButton
              icon={TrashIcon}
              label={`Retirer la photo ${position}`}
              tone={IconButtonTone.Danger}
              isSmall
              onClick={() => onRemove(key)}
            />
          </div>
          <TextField
            id={`${key}-title`}
            label="Nom"
            placeholder="Ex. Pull col roulé gris"
            isRequired
            value={values.title}
            error={titleError}
            onChange={(value) => onChange(key, 'title', value)}
          />
        </div>
      </div>
      <div className={styles.selects}>
        <SelectField
          id={`${key}-type`}
          label="Type"
          layout={FieldLayout.Stacked}
          value={values.pieceType}
          options={PIECE_TYPE_OPTIONS}
          onChange={(value) => {
            const pieceType = toPieceType(value);
            onChange(key, 'pieceType', pieceType);
            onChange(key, 'subtype', toPieceSubtype(pieceType, values.subtype));
          }}
        />
        <SubtypeField
          id={`${key}-subtype`}
          pieceType={values.pieceType}
          value={values.subtype}
          onChange={(subtype) => onChange(key, 'subtype', subtype)}
        />
        <SelectField
          id={`${key}-color`}
          label="Couleur"
          layout={FieldLayout.Stacked}
          value={values.color ?? ''}
          options={BATCH_COLOR_OPTIONS}
          onChange={(value) => onChange(key, 'color', toPieceColor(value))}
        />
        <SelectField
          id={`${key}-secondary-color`}
          label="2e couleur"
          layout={FieldLayout.Stacked}
          value={values.secondaryColor ?? ''}
          options={BATCH_COLOR_OPTIONS}
          onChange={(value) => onChange(key, 'secondaryColor', toPieceColor(value))}
        />
      </div>
      <StatusToggle value={values.status} onChange={(value) => onChange(key, 'status', value)} />
    </li>
  );
});
