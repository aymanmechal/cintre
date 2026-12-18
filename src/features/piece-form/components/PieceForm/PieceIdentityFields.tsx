import { PIECE_TYPE_OPTIONS } from '../../../../entities/piece/constants/pieceTypeOptions';
import type { PieceFormErrors, PieceFormValues, ChangePieceFormField } from '../../types/pieceForm';
import { PIECE_SUBTYPES_BY_TYPE } from '../../../../entities/piece/constants/subtypes';
import { toPieceType } from '../../../../entities/piece/utils/categories';
import { toPieceSubtype } from '../../../../entities/piece/utils/subtypes';
import { FieldLayout } from '../../../../shared/ui/Form/fieldLayout';
import { SelectField } from '../../../../shared/ui/Form/SelectField';
import { TextField } from '../../../../shared/ui/Form/TextField';
import { TextFieldType } from '../../../../shared/ui/Form/textFieldType';
import { ColorFields } from '../ColorFields/ColorFields';
import { SubtypeField } from '../SubtypeField/SubtypeField';
import styles from './PieceIdentityFields.module.css';

interface PieceIdentityFieldsProps {
  values: PieceFormValues;
  errors: PieceFormErrors;
  onChange: ChangePieceFormField;
}

export function PieceIdentityFields({ values, errors, onChange }: PieceIdentityFieldsProps) {
  const hasSubtypes = PIECE_SUBTYPES_BY_TYPE[values.pieceType].length > 0;

  function changePieceType(value: string) {
    const pieceType = toPieceType(value);
    onChange('pieceType', pieceType);
    onChange('subtype', toPieceSubtype(pieceType, values.subtype));
  }

  return (
    <>
      <TextField
        id="piece-title"
        label="Nom"
        placeholder="Ex. Pull col roulé gris"
        isRequired
        value={values.title}
        error={errors.title}
        onChange={(value) => onChange('title', value)}
      />
      <div className={hasSubtypes ? styles.two : undefined}>
        <SelectField
          id="piece-type"
          label="Type"
          layout={FieldLayout.Stacked}
          value={values.pieceType}
          options={PIECE_TYPE_OPTIONS}
          onChange={changePieceType}
        />
        <SubtypeField
          id="piece-subtype"
          pieceType={values.pieceType}
          value={values.subtype}
          onChange={(subtype) => onChange('subtype', subtype)}
        />
      </div>
      <ColorFields values={values} onChange={onChange} />
      <div className={styles.two}>
        <TextField
          id="piece-brand"
          label="Marque"
          placeholder="Ex. Uniqlo"
          value={values.brand}
          onChange={(value) => onChange('brand', value)}
        />
        <TextField
          id="piece-price"
          label="Prix (€)"
          type={TextFieldType.Number}
          placeholder="Ex. 39.90"
          value={values.price}
          error={errors.price}
          onChange={(value) => onChange('price', value)}
        />
      </div>
    </>
  );
}
