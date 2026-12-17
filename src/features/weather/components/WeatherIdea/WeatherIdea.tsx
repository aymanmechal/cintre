import { ShuffleIcon } from '@phosphor-icons/react';
import { useWeatherOutfit } from '../../hooks/useWeatherOutfit';
import type { WeatherSummary } from '../../types/weather';
import { KeptOutfitMessage } from '../../../outfits/components/OutfitIdeas/KeptOutfitMessage';
import { OutfitHarmony } from '../../../../entities/outfit/components/OutfitHarmony/OutfitHarmony';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './WeatherIdea.module.css';

interface WeatherIdeaProps {
  weather: WeatherSummary;
}

export function WeatherIdea({ weather }: WeatherIdeaProps) {
  const { idea, canShuffle, keptOutfitName, shuffle, keepIdea } = useWeatherOutfit(weather);

  return (
    <div className={styles.idea}>
      {idea === null && (
        <p className={styles.empty}>
          Pas de nouvelle tenue complète pour ce temps-là. Ajoute un haut et un bas de saison.
        </p>
      )}
      {idea !== null && (
        <article className={styles.card} aria-label="Tenue conseillée">
          <OutfitHarmony items={idea.items} />
          <ul className={styles.look}>
            {idea.items.map(({ piece }) => (
              <li key={piece.id}>
                <figure className={styles.piece} data-piece-type={piece.pieceType}>
                  <span className={styles.media}>
                    <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
                  </span>
                  <figcaption className={styles.caption}>{piece.title}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Button onClick={() => keepIdea(idea)}>Garder cette tenue</Button>
            {canShuffle && (
              <Button variant={ButtonVariant.Quiet} onClick={shuffle}>
                <ShuffleIcon aria-hidden="true" />
                Une autre tenue
              </Button>
            )}
          </div>
        </article>
      )}
      <KeptOutfitMessage outfitName={keptOutfitName} />
    </div>
  );
}
