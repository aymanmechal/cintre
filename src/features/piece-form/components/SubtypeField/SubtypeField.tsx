import type { PieceType } from '../../../../entities/piece/constants/categories';
import {
  PIECE_SUBTYPES_BY_TYPE,
  type PieceSubtype,
} from '../../../../entities/piece/constants/subtypes';
import {
  listSubtypeOptions,
  NO_SUBTYPE,
  toPieceSubtype,
} from '../../../../entities/piece/utils/subtypes';
import { FieldLayout } from '../../../../shared/ui/Form/fieldLayout';
import { SelectField } from '../../../../shared/ui/Form/SelectField';

interface SubtypeFieldProps {
  id: string;
  pieceType: PieceType;
  value: PieceSubtype | null;
  onChange: (subtype: PieceSubtype | null) => void;
}

export function SubtypeField({ id, pieceType, value, onChange }: SubtypeFieldProps) {
  if (PIECE_SUBTYPES_BY_TYPE[pieceType].length === 0) return null;

  return (
    <SelectField
      id={id}
      label="Sous-catégorie"
      layout={FieldLayout.Stacked}
      value={value ?? NO_SUBTYPE}
      options={listSubtypeOptions(pieceType)}
      onChange={(subtype) => onChange(toPieceSubtype(pieceType, subtype))}
    />
  );
}
