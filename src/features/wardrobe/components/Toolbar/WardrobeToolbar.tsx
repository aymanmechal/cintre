import type { WardrobeSelection } from '../../hooks/useWardrobeSelection';
import type { WardrobeViewState } from '../../hooks/useWardrobeView';
import { WardrobeSubtypeChips } from '../TypeChips/WardrobeSubtypeChips';
import { WardrobeTypeChips } from '../TypeChips/WardrobeTypeChips';
import { listSubtypeFilters } from '../../utils/wardrobeView';
import { SelectModeButton } from './SelectModeButton';
import { StatusTabs } from './StatusTabs';
import { WardrobeMoreFilters } from './WardrobeMoreFilters';
import { WardrobeSearchField } from './WardrobeSearchField';
import styles from './WardrobeToolbar.module.css';

interface WardrobeToolbarProps {
  viewState: WardrobeViewState;
  selection: WardrobeSelection;
}

export function WardrobeToolbar({ viewState, selection }: WardrobeToolbarProps) {
  const { view } = viewState;

  return (
    <div className={styles.toolbar}>
      <div className={styles.status}>
        <StatusTabs
          selectedStatus={view.status}
          countOfStatus={viewState.countOfStatus}
          onSelect={viewState.changeStatus}
        />
      </div>
      <div className={styles.search}>
        <WardrobeSearchField value={view.search} onChange={viewState.changeSearch} />
      </div>
      <div className={styles.actions}>
        <WardrobeMoreFilters viewState={viewState} />
        <SelectModeButton
          isSelecting={selection.isSelecting}
          onToggle={selection.toggleSelecting}
        />
      </div>
      <div className={styles.chips}>
        <WardrobeTypeChips
          selectedTypes={view.pieceTypes}
          onToggle={viewState.togglePieceType}
          onClear={viewState.clearPieceTypes}
        />
        <WardrobeSubtypeChips
          subtypes={listSubtypeFilters(view)}
          selectedSubtypes={view.subtypes}
          onToggle={viewState.toggleSubtype}
          onClear={viewState.clearSubtypes}
        />
      </div>
    </div>
  );
}
