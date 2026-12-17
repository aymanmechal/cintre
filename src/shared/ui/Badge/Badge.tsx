import { BadgeTone } from './badgeTone';
import styles from './Badge.module.css';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ label, tone = BadgeTone.Plain, className }: BadgeProps) {
  const classNames = [styles.badge, styles[tone], className].filter(Boolean).join(' ');
  return <span className={classNames}>{label}</span>;
}
