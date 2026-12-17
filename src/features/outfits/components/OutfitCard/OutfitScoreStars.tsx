import { StarIcon } from '@phosphor-icons/react';
import {
  MAX_OUTFIT_SCORE,
  NO_SCORE,
  SCORE_VALUES,
} from '../../../../entities/outfit/constants/outfits';
import styles from './OutfitScoreStars.module.css';

interface OutfitScoreStarsProps {
  score: number;
}

export function OutfitScoreStars({ score }: OutfitScoreStarsProps) {
  const label = score > NO_SCORE ? `Score : ${score} sur ${MAX_OUTFIT_SCORE}` : 'Pas encore notée';

  return (
    <span className={styles.stars} role="img" aria-label={label}>
      {SCORE_VALUES.map((value) =>
        value <= score ? (
          <StarIcon key={value} weight="fill" aria-hidden="true" />
        ) : (
          <StarIcon key={value} className={styles.off} aria-hidden="true" />
        ),
      )}
    </span>
  );
}
