import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import styles from './WardrobeSearchField.module.css';

interface WardrobeSearchFieldProps {
  value: string;
  onChange: (search: string) => void;
}

export function WardrobeSearchField({ value, onChange }: WardrobeSearchFieldProps) {
  return (
    <div className={styles.field}>
      <label className="visually-hidden" htmlFor="wardrobe-search">
        Rechercher
      </label>
      <MagnifyingGlassIcon className={styles.icon} aria-hidden="true" />
      <input
        id="wardrobe-search"
        data-testid="wardrobe-search"
        className={styles.input}
        type="text"
        placeholder="Rechercher une pièce, une marque…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value !== '' && (
        <span className={styles.clear}>
          <IconButton
            icon={XIcon}
            label="Effacer la recherche"
            isSmall
            onClick={() => onChange('')}
          />
        </span>
      )}
    </div>
  );
}
