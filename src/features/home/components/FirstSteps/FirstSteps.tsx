import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import {
  FIRST_STEP_ACTIONS,
  FIRST_STEP_BLOCKED_HINTS,
  FIRST_STEP_HINTS,
  FIRST_STEP_ROUTES,
  FIRST_STEP_TITLES,
  FIRST_STEPS,
  FirstStepStatus,
} from '../../constants/firstSteps';
import { useFirstSteps } from '../../hooks/useFirstSteps';
import styles from './FirstSteps.module.css';

export function FirstSteps() {
  const { isVisible, statuses, doneCount, hide } = useFirstSteps();

  if (!isVisible) return null;

  return (
    <section className={styles.card} aria-labelledby="first-steps-title">
      <header className={styles.header}>
        <h2 id="first-steps-title" className={styles.title}>
          Premiers pas
        </h2>
        <Button
          variant={ButtonVariant.Quiet}
          size={ButtonSize.Small}
          aria-label="Masquer les premiers pas"
          onClick={hide}
        >
          Masquer
        </Button>
      </header>
      <div className={styles.progress}>
        <progress
          className={styles.bar}
          aria-label="Premiers pas faits"
          max={FIRST_STEPS.length}
          value={doneCount}
        />
        <span className={styles.count}>
          {doneCount} sur {FIRST_STEPS.length}
        </span>
      </div>
      <ol className={styles.steps}>
        {FIRST_STEPS.map((step) => {
          const status = statuses[step];
          const isDone = status === FirstStepStatus.Done;
          return (
            <li key={step} className={styles.step} data-status={status}>
              {isDone ? (
                <CheckCircleIcon className={styles.icon} weight="fill" aria-hidden="true" />
              ) : (
                <CircleIcon className={styles.icon} aria-hidden="true" />
              )}
              <div className={styles.text}>
                <p id={`first-step-${step}`} className={styles.stepTitle}>
                  {FIRST_STEP_TITLES[step]}
                  {isDone && <span className="visually-hidden"> (fait)</span>}
                </p>
                {!isDone && (
                  <p className={styles.hint}>
                    {status === FirstStepStatus.Blocked
                      ? FIRST_STEP_BLOCKED_HINTS[step]
                      : FIRST_STEP_HINTS[step]}
                  </p>
                )}
              </div>
              {status === FirstStepStatus.Todo && (
                <ButtonLink
                  to={FIRST_STEP_ROUTES[step]}
                  size={ButtonSize.Small}
                  aria-describedby={`first-step-${step}`}
                >
                  {FIRST_STEP_ACTIONS[step]}
                </ButtonLink>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
