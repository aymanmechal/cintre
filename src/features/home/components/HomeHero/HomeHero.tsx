import { PlusIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import styles from './HomeHero.module.css';

export function HomeHero() {
  return (
    <header className={styles.hero}>
      <h1 className={styles.title}>
        Ta garde-robe, <em className={styles.accent}>enfin visible.</em>
      </h1>
      <p className={styles.subtitle}>
        Range ce que tu possèdes, note ce qui te fait envie et invente des tenues sans jamais
        oublier ce qui dort au fond du tiroir.
      </p>
      <div className={styles.actions}>
        <ButtonLink to={ROUTES.addPiece} variant={ButtonVariant.Primary} size={ButtonSize.Large}>
          <PlusIcon weight="bold" aria-hidden="true" />
          Ajouter une pièce
        </ButtonLink>
        <ButtonLink to={ROUTES.wardrobe} size={ButtonSize.Large}>
          Ma garde-robe
        </ButtonLink>
      </div>
    </header>
  );
}
