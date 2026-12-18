import type { FormEvent } from 'react';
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

  // Sur téléphone, l'erreur peut être loin au-dessus du bouton : on y amène l'utilisateur.
  function submitAndShowFirstError(event: FormEvent<HTMLFormElement>) {
    const formElement = event.currentTarget;
    submit(event);
    requestAnimationFrame(() => {
      const firstError = formElement.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!firstError) return;
      firstError.scrollIntoView({ block: 'center' });
      firstError.focus({ preventScroll: true });
    });
  }

  return (
    <form className={styles.form} noValidate onSubmit={submitAndShowFirstError}>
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
