import { SubmitStatus } from '../../constants/pieceForm';
import type { PieceFormState } from '../../hooks/usePieceForm';
import type { PieceFormLabels } from '../../types/pieceForm';
import { PhotoField } from '../PhotoField/PhotoField';
import { PieceDetailsFields } from './PieceDetailsFields';
import { PieceFormSubmitButton } from './PieceFormSubmitButton';
import { PieceIdentityFields } from './PieceIdentityFields';
import { PieceStorageFields } from './PieceStorageFields';
import styles from './PieceForm.module.css';

interface PieceFormProps {
  form: PieceFormState;
  labels: PieceFormLabels;
}

export function PieceForm({ form, labels }: PieceFormProps) {
  const { values, errors, submitStatus, changeField, applyRecognition, submit } = form;

  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <div className={styles.top}>
        <PhotoField
          photoId={values.photoId}
          imageUrl={values.imageUrl}
          imageUrlError={errors.imageUrl}
          onChange={(photoId) => changeField('photoId', photoId)}
          onImageUrlChange={(value) => changeField('imageUrl', value)}
          onRecognized={applyRecognition}
        />
        <div className={styles.fields}>
          <PieceIdentityFields values={values} errors={errors} onChange={changeField} />
          <PieceStorageFields values={values} onChange={changeField} />
        </div>
      </div>
      <PieceDetailsFields values={values} errors={errors} onChange={changeField} />
      <div className={styles.footer}>
        <p className={styles.requiredHint}>* champ obligatoire</p>
        <PieceFormSubmitButton
          isSubmitting={submitStatus === SubmitStatus.Submitting}
          labels={labels}
        />
      </div>
    </form>
  );
}
