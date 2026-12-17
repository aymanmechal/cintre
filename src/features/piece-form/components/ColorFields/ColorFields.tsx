import { PlusIcon, XIcon } from '@phosphor-icons/react';
import { useColorFields } from '../../hooks/useColorFields';
import type { ChangePieceFormField, PieceFormValues } from '../../types/pieceForm';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { ColorPicker } from '../ColorPicker/ColorPicker';
import styles from './ColorFields.module.css';

interface ColorFieldsProps {
  values: PieceFormValues;
  onChange: ChangePieceFormField;
}

export function ColorFields({ values, onChange }: ColorFieldsProps) {
  const {
    isSecondaryOpen,
    changePrimaryColor,
    changeSecondaryColor,
    openSecondary,
    removeSecondary,
  } = useColorFields(values, onChange);

  return (
    <div className={styles.fields}>
      <ColorPicker label="Couleur" value={values.color} onChange={changePrimaryColor} />
      {isSecondaryOpen ? (
        <>
          <ColorPicker
            label="Couleur secondaire"
            value={values.secondaryColor}
            disabledColor={values.color}
            onChange={changeSecondaryColor}
          />
          <Button
            variant={ButtonVariant.Quiet}
            size={ButtonSize.Small}
            className={styles.action}
            onClick={removeSecondary}
          >
            <XIcon aria-hidden="true" />
            Retirer la couleur secondaire
          </Button>
        </>
      ) : (
        <Button
          variant={ButtonVariant.Quiet}
          size={ButtonSize.Small}
          className={styles.action}
          onClick={openSecondary}
        >
          <PlusIcon aria-hidden="true" />
          Ajouter une couleur secondaire
        </Button>
      )}
    </div>
  );
}
