import { FunnelSimpleIcon } from '@phosphor-icons/react';
import { SEASON_OPTIONS } from '../../../../entities/piece/constants/seasonOptions';
import { toSeason } from '../../../../entities/piece/utils/seasons';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FieldLayout } from '../../../../shared/ui/Form/fieldLayout';
import { CheckboxField } from '../../../../shared/ui/Form/CheckboxField';
import { SelectField } from '../../../../shared/ui/Form/SelectField';
import type { SelectOption } from '../../../../shared/ui/Form/selectOption';
import type { WardrobeViewState } from '../../hooks/useWardrobeView';
import { SHOW_AVAILABILITY } from '../../../../entities/piece/constants/wardrobe';
import { countActiveFilters, hasActiveFilters } from '../../utils/wardrobeView';
import { WardrobeColorFilter } from '../ColorFilter/WardrobeColorFilter';
import { WardrobeSortSelect } from './WardrobeSortSelect';
import styles from './WardrobeMoreFilters.module.css';

const ALL = '';

const SEASON_FILTER_OPTIONS: readonly SelectOption[] = [
  { value: ALL, label: 'Toutes les saisons' },
  ...SEASON_OPTIONS.filter((option) => option.value !== ALL),
];

interface WardrobeMoreFiltersProps {
  viewState: WardrobeViewState;
}

export function WardrobeMoreFilters({ viewState }: WardrobeMoreFiltersProps) {
  const { view, tags } = viewState;
  const activeFilterCount = countActiveFilters(view);
  const tagOptions: SelectOption[] = [
    { value: ALL, label: 'Tous les tags' },
    ...tags.map((tag) => ({ value: tag, label: `#${tag}` })),
  ];

  return (
    <details className={styles.details}>
      <summary className={styles.summary}>
        <FunnelSimpleIcon className={styles.icon} aria-hidden="true" />
        Filtres
        {activeFilterCount > 0 && <span className={styles.badge}>{activeFilterCount}</span>}
      </summary>
      <div className={styles.fields}>
        <WardrobeColorFilter selectedColors={view.colors} onToggle={viewState.toggleColor} />
        <SelectField
          id="wardrobe-season"
          label="Saison"
          value={view.season ?? ALL}
          options={SEASON_FILTER_OPTIONS}
          layout={FieldLayout.Stacked}
          onChange={(value) => viewState.changeSeason(toSeason(value))}
        />
        {tags.length > 0 && (
          <SelectField
            id="wardrobe-tag"
            label="Tag"
            value={view.tag ?? ALL}
            options={tagOptions}
            layout={FieldLayout.Stacked}
            onChange={(value) => viewState.changeTag(value === ALL ? null : value)}
          />
        )}
        <CheckboxField
          id="wardrobe-only-favorites"
          label="Mes favoris seulement"
          isChecked={view.onlyFavorites}
          onChange={viewState.toggleOnlyFavorites}
        />
        {SHOW_AVAILABILITY && (
          <CheckboxField
            id="wardrobe-only-available"
            label="Disponibles seulement"
            isChecked={view.onlyAvailable}
            onChange={viewState.toggleOnlyAvailable}
          />
        )}
        <WardrobeSortSelect value={view.sortOrder} onChange={viewState.changeSortOrder} />
        {hasActiveFilters(view) && (
          <Button variant={ButtonVariant.Quiet} onClick={viewState.resetFilters}>
            Effacer les filtres
          </Button>
        )}
      </div>
    </details>
  );
}
