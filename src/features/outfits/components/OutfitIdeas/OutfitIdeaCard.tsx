import { PlusIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { COLOR_HARMONY_LABELS } from '../../../../entities/outfit/constants/outfits';
import type { OutfitIdea } from '../../../../entities/outfit/types/outfit';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { OutfitHarmony } from '../../../../entities/outfit/components/OutfitHarmony/OutfitHarmony';
import { OutfitPieceThumbnail } from '../../../../entities/outfit/components/OutfitPieceThumbnail/OutfitPieceThumbnail';
import styles from './OutfitIdeaCard.module.css';

interface OutfitIdeaCardProps {
  idea: OutfitIdea;
  onKeep: (idea: OutfitIdea) => void;
  children?: ReactNode;
}

export function OutfitIdeaCard({ idea, onKeep, children }: OutfitIdeaCardProps) {
  return (
    <article className={styles.card} aria-label={`Idée : ${COLOR_HARMONY_LABELS[idea.harmony]}`}>
      <ul className={styles.pieces}>
        {idea.items.map((item) => (
          <li key={item.piece.id}>
            <OutfitPieceThumbnail item={item} />
          </li>
        ))}
      </ul>
      <OutfitHarmony items={idea.items} />
      <div className={styles.actions}>
        <Button
          variant={ButtonVariant.Primary}
          size={ButtonSize.Small}
          onClick={() => onKeep(idea)}
        >
          <PlusIcon aria-hidden="true" />
          Garder cette tenue
        </Button>
        {children}
      </div>
    </article>
  );
}
