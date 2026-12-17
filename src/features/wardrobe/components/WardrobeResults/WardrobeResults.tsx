import type { WardrobeViewState } from '../../hooks/useWardrobeView';
import { useToday } from '../../../../shared/hooks/useToday';
import type { WardrobeSelection } from '../../hooks/useWardrobeSelection';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { OwnershipStatus } from '../../../../entities/piece/constants/wardrobe';
import { WardrobeSortOrder } from '../../constants/wardrobeView';
import { countForgottenItems } from '../../../../entities/piece/utils/wornDates';
import { ForgottenReminder } from '../ForgottenReminder/ForgottenReminder';
import { EmptyStatusTab } from '../EmptyWardrobe/EmptyStatusTab';
import { NoMatchingWardrobeItems } from '../EmptyWardrobe/NoMatchingWardrobeItems';
import { WardrobeItemGrid } from '../ItemCard/WardrobeItemGrid';
import { WardrobeResultsHeading } from './WardrobeResultsHeading';

interface WardrobeResultsProps {
  viewState: WardrobeViewState;
  selection: WardrobeSelection;
}

export function WardrobeResults({ viewState, selection }: WardrobeResultsProps) {
  const { view, visibleItems } = viewState;
  const { items } = useWardrobe();
  const today = useToday();
  const forgottenCount = countForgottenItems(items, today);
  const shouldRemindForgotten =
    view.status === OwnershipStatus.Owned &&
    forgottenCount > 0 &&
    view.sortOrder !== WardrobeSortOrder.LeastRecentlyWorn;

  if (viewState.countOfStatus(view.status) === 0) {
    return <EmptyStatusTab status={view.status} />;
  }

  if (visibleItems.length === 0) {
    return <NoMatchingWardrobeItems onResetFilters={viewState.resetFilters} />;
  }

  return (
    <>
      {shouldRemindForgotten && (
        <ForgottenReminder
          forgottenCount={forgottenCount}
          onShowForgotten={viewState.changeSortOrder}
        />
      )}
      <WardrobeResultsHeading view={view} itemCount={visibleItems.length} />
      <WardrobeItemGrid items={visibleItems} selection={selection} />
    </>
  );
}
