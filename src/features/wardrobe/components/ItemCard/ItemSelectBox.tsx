import styles from './ItemSelectBox.module.css';

interface ItemSelectBoxProps {
  pieceId: number;
  pieceTitle: string;
  isSelected: boolean;
  onToggle: () => void;
}

export function ItemSelectBox({ pieceId, pieceTitle, isSelected, onToggle }: ItemSelectBoxProps) {
  return (
    <span className={styles.box}>
      <input
        id={`select-piece-${pieceId}`}
        className={styles.input}
        type="checkbox"
        aria-label={`Sélectionner ${pieceTitle}`}
        checked={isSelected}
        onChange={onToggle}
      />
    </span>
  );
}
