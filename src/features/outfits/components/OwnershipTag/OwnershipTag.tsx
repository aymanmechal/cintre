import {
  OWNERSHIP_STATUS_LABELS,
  OwnershipStatus,
} from '../../../../entities/piece/constants/wardrobe';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';

interface OwnershipTagProps {
  status: OwnershipStatus;
}

/** Signale une envie ; une pièce possédée n'a pas besoin d'étiquette. */
export function OwnershipTag({ status }: OwnershipTagProps) {
  if (status !== OwnershipStatus.Wanted) return null;
  return <Badge label={OWNERSHIP_STATUS_LABELS[status]} tone={BadgeTone.Accent} />;
}
