import { StarIcon } from '@phosphor-icons/react';
import {
  MAX_OUTFIT_SCORE,
  NO_SCORE,
  SCORE_VALUES,
} from '../../../../entities/outfit/constants/outfits';
import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import type { Outfit } from '../../../../entities/outfit/types/outfit';
import { Disclosure } from '../../../../shared/ui/Disclosure/Disclosure';
import styles from './OutfitNotes.module.css';

interface OutfitNotesProps {
  outfit: Outfit;
}

export function OutfitNotes({ outfit }: OutfitNotesProps) {
  const { updateOutfit } = useOutfits();

  function toggleScore(score: number) {
    updateOutfit({ ...outfit, score: score === outfit.score ? NO_SCORE : score });
  }

  return (
    <Disclosure
      summary={`Note et score${outfit.score > NO_SCORE ? ` ${outfit.score}/${MAX_OUTFIT_SCORE}` : ''}`}
    >
      <div className={styles.body}>
        <div className={styles.stars} role="group" aria-label={`Score de ${outfit.name}`}>
          {SCORE_VALUES.map((score) => (
            <button
              key={score}
              type="button"
              className={styles.star}
              aria-label={`${score} sur ${MAX_OUTFIT_SCORE}`}
              aria-pressed={score <= outfit.score}
              onClick={() => toggleScore(score)}
            >
              <StarIcon weight={score <= outfit.score ? 'fill' : 'regular'} aria-hidden="true" />
            </button>
          ))}
        </div>
        <label className={styles.label}>
          Note perso
          <textarea
            className={styles.note}
            rows={2}
            value={outfit.note}
            onChange={(event) => updateOutfit({ ...outfit, note: event.target.value })}
          />
        </label>
      </div>
    </Disclosure>
  );
}
