import { FireIcon, HeartIcon, SmileyMehIcon, type Icon } from '@phosphor-icons/react';
import { Reaction } from '../../constants/sharing';
import styles from './VoteChoices.module.css';

const REACTION_ICONS: Record<Reaction, Icon> = {
  [Reaction.Love]: HeartIcon,
  [Reaction.Fire]: FireIcon,
  [Reaction.Unsure]: SmileyMehIcon,
};

interface VoteChoiceIconProps {
  choice: string;
}

/** Icône d'une réaction, ou numéro de la tenue pour un sondage (« 0 » devient 1). */
export function VoteChoiceIcon({ choice }: VoteChoiceIconProps) {
  const ReactionIcon = REACTION_ICONS[choice as Reaction];
  if (ReactionIcon)
    return <ReactionIcon className={styles.icon} weight="fill" aria-hidden="true" />;
  return (
    <span className={styles.number} aria-hidden="true">
      {Number(choice) + 1}
    </span>
  );
}
