import {
  OUTFIT_READINESS_LABELS,
  OutfitReadiness,
} from '../../../../entities/outfit/constants/outfits';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';

const READINESS_TONES: Record<OutfitReadiness, BadgeTone> = {
  [OutfitReadiness.Ready]: BadgeTone.Mint,
  [OutfitReadiness.Goal]: BadgeTone.Accent,
};

interface OutfitReadinessBadgeProps {
  readiness: OutfitReadiness;
}

export function OutfitReadinessBadge({ readiness }: OutfitReadinessBadgeProps) {
  return <Badge label={OUTFIT_READINESS_LABELS[readiness]} tone={READINESS_TONES[readiness]} />;
}
