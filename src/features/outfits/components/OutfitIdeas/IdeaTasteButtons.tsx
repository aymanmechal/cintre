import { ThumbsDownIcon, ThumbsUpIcon } from '@phosphor-icons/react';
import styles from './IdeaTasteButtons.module.css';

interface IdeaTasteButtonsProps {
  isLiked: boolean;
  onToggleLike: () => void;
  onDislike: () => void;
}

export function IdeaTasteButtons({ isLiked, onToggleLike, onDislike }: IdeaTasteButtonsProps) {
  return (
    <span className={styles.tastes}>
      <button
        type="button"
        className={styles.taste}
        aria-label="J’aime cette idée"
        aria-pressed={isLiked}
        onClick={onToggleLike}
      >
        <ThumbsUpIcon weight={isLiked ? 'fill' : 'regular'} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.taste}
        aria-label="Pas pour moi, masquer cette idée"
        onClick={onDislike}
      >
        <ThumbsDownIcon aria-hidden="true" />
      </button>
    </span>
  );
}
