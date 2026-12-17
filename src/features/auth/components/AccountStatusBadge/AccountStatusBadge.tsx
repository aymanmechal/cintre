import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { useAuth } from '../../context/useAuth';
import styles from './AccountStatusBadge.module.css';

export function AccountStatusBadge() {
  const { user } = useAuth();

  if (user === null) return null;
  return <Badge label="Connecté" tone={BadgeTone.Mint} className={styles.badge} />;
}
