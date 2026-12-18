import { useState } from 'react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FieldLayout } from '../../../../shared/ui/Form/fieldLayout';
import { SelectField } from '../../../../shared/ui/Form/SelectField';
import { TextField } from '../../../../shared/ui/Form/TextField';
import {
  AVAILABILITY_OPTIONS,
  OWNERSHIP_STATUS_OPTIONS,
} from '../../../../entities/piece/constants/selectOptions';
import {
  PIECE_SUBTYPE_LABELS,
  type PieceSubtype,
} from '../../../../entities/piece/constants/subtypes';
import type { WardrobeSelection } from '../../hooks/useWardrobeSelection';
import { formatSelectionCount } from '../../utils/bulkEdit';
import { SHOW_AVAILABILITY } from '../../../../entities/piece/constants/wardrobe';
import { toAvailability, toOwnershipStatus } from '../../../../entities/piece/utils/wardrobe';
import styles from './SelectionBar.module.css';

const NO_CHOICE = '';
const CHOOSE_OPTION = { value: NO_CHOICE, label: 'Choisir…' };
const AVAILABILITY_CHOICES = [CHOOSE_OPTION, ...AVAILABILITY_OPTIONS];
const STATUS_CHOICES = [CHOOSE_OPTION, ...OWNERSHIP_STATUS_OPTIONS];
const CLEAR_SUBTYPE = 'aucune';

function listSubtypeChoices(subtypes: readonly PieceSubtype[]) {
  return [
    CHOOSE_OPTION,
    ...subtypes.map((subtype) => ({ value: subtype, label: PIECE_SUBTYPE_LABELS[subtype] })),
    { value: CLEAR_SUBTYPE, label: 'Pas précisée' },
  ];
}

interface SelectionBarProps {
  selection: WardrobeSelection;
}

export function SelectionBar({ selection }: SelectionBarProps) {
  const [tagsText, setTagsText] = useState('');

  if (!selection.isSelecting) return null;

  function addTags() {
    selection.applyTags(tagsText);
    setTagsText('');
  }

  return (
    <section className={styles.bar} aria-label="Actions sur la sélection">
      <div className={styles.summary}>
        <p className={styles.count} aria-live="polite">
          {formatSelectionCount(selection.selectedCount)}
        </p>
        <Button variant={ButtonVariant.Quiet} onClick={selection.selectAll}>
          Tout sélectionner
        </Button>
        <Button variant={ButtonVariant.Quiet} onClick={selection.clearSelection}>
          Tout désélectionner
        </Button>
      </div>
      {selection.selectedCount > 0 && (
        <div className={styles.actions}>
          <Button variant={ButtonVariant.Primary} onClick={selection.applyFavorite}>
            {selection.allAreFavorites ? 'Retirer des favoris' : 'Mettre en favoris'}
          </Button>
          {SHOW_AVAILABILITY && (
            <SelectField
              id="selection-availability"
              label="Disponibilité"
              layout={FieldLayout.Stacked}
              value={NO_CHOICE}
              options={AVAILABILITY_CHOICES}
              onChange={(value) => {
                if (value !== NO_CHOICE) selection.applyAvailability(toAvailability(value));
              }}
            />
          )}
          <SelectField
            id="selection-status"
            label="Statut"
            layout={FieldLayout.Stacked}
            value={NO_CHOICE}
            options={STATUS_CHOICES}
            onChange={(value) => {
              if (value !== NO_CHOICE) selection.applyStatus(toOwnershipStatus(value));
            }}
          />
          {selection.sharedSubtypes.length > 0 && (
            <SelectField
              id="selection-subtype"
              label="Sous-catégorie"
              layout={FieldLayout.Stacked}
              value={NO_CHOICE}
              options={listSubtypeChoices(selection.sharedSubtypes)}
              onChange={(value) => {
                const subtype = selection.sharedSubtypes.find((candidate) => candidate === value);
                if (subtype) selection.applySubtype(subtype);
                if (value === CLEAR_SUBTYPE) selection.applySubtype(null);
              }}
            />
          )}
          {selection.guessableCount > 0 && (
            <Button onClick={selection.applyGuessedSubtypes}>
              Ranger d’après le nom ({selection.guessableCount})
            </Button>
          )}
          <TextField
            id="selection-tags"
            label="Ajouter des tags"
            placeholder="Ex. soirée, vacances"
            value={tagsText}
            onChange={setTagsText}
          />
          <Button onClick={addTags}>Ajouter les tags</Button>
        </div>
      )}
    </section>
  );
}
