import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { FeedbackTone } from './feedbackTone';
import styles from './FormFeedback.module.css';

interface FormFeedbackProps {
  tone: FeedbackTone;
  children: ReactNode;
}

export function FormFeedback({ tone, children }: FormFeedbackProps) {
  const isError = tone === FeedbackTone.Error;
  const Icon = isError ? WarningCircleIcon : CheckCircleIcon;

  return (
    <p className={`${styles.feedback} ${styles[tone]}`} role={isError ? 'alert' : 'status'}>
      <Icon className={styles.icon} weight="fill" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
