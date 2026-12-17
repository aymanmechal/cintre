import { REACTION_LABELS, Reaction } from '../../constants/sharing';
import { VoteChoiceIcon } from './VoteChoiceIcon';
import styles from './VoteTally.module.css';

interface VoteTallyProps {
  counts: Record<string, number>;
}

function describeChoice(choice: string): string {
  return REACTION_LABELS[choice as Reaction] ?? `Tenue ${Number(choice) + 1}`;
}

export function VoteTally({ counts }: VoteTallyProps) {
  const choices = Object.keys(counts);
  if (choices.length === 0) return <span className={styles.none}>Pas encore d’avis</span>;

  return (
    <ul className={styles.tally}>
      {choices.map((choice) => (
        <li key={choice} className={styles.entry}>
          <VoteChoiceIcon choice={choice} />
          <span className="visually-hidden">{describeChoice(choice)} :</span>
          {counts[choice]}
        </li>
      ))}
    </ul>
  );
}
