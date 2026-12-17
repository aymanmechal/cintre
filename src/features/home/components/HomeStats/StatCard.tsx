import { Link } from 'react-router';
import styles from './StatCard.module.css';

interface StatCardProps {
  value: number;
  label: string;
  to: string;
}

export function StatCard({ value, label, to }: StatCardProps) {
  return (
    <Link className={styles.card} to={to}>
      <span className={styles.value}>{value}</span>
      <span className={styles.label}>{label}</span>
    </Link>
  );
}
