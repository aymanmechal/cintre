import { CaretDownIcon, CheckIcon, LinkIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { useMyShares } from '../../hooks/useMyShares';
import { countVotes } from '../../utils/sharing';
import { VoteTally } from '../VoteChoices/VoteTally';
import styles from './MySharesPanel.module.css';

export function MySharesPanel() {
  const { shares, copiedId, load, copy, stop } = useMyShares();

  return (
    <details className={styles.panel} onToggle={(event) => event.currentTarget.open && load()}>
      <summary className={styles.summary}>
        <LinkIcon aria-hidden="true" />
        Mes tenues partagées
        <CaretDownIcon className={styles.caret} aria-hidden="true" />
      </summary>
      {shares === null && <p className={styles.hint}>Un instant…</p>}
      {shares?.length === 0 && (
        <p className={styles.hint}>Rien de partagé pour l’instant. Tes tenues restent privées.</p>
      )}
      <ul className={styles.list}>
        {shares?.map((share) => (
          <li key={share.id} className={styles.row}>
            <span className={styles.title}>{share.title}</span>
            <VoteTally counts={countVotes(share.votes)} />
            <span className={styles.actions}>
              <Button
                variant={ButtonVariant.Quiet}
                size={ButtonSize.Small}
                onClick={() => copy(share.id)}
              >
                {copiedId === share.id ? (
                  <>
                    <CheckIcon aria-hidden="true" />
                    Copié
                  </>
                ) : (
                  <>
                    <LinkIcon aria-hidden="true" />
                    Copier le lien
                  </>
                )}
              </Button>
              <Button
                variant={ButtonVariant.Danger}
                size={ButtonSize.Small}
                aria-label={`Arrêter le partage de ${share.title}`}
                onClick={() => stop(share.id)}
              >
                Arrêter
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
