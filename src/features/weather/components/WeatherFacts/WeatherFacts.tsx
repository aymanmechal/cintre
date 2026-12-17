import type { WeatherSummary } from '../../types/weather';
import { formatRainChance, formatTemperatureRange } from '../../utils/weatherMessages';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import styles from './WeatherFacts.module.css';

interface WeatherFactsProps {
  weather: WeatherSummary;
}

export function WeatherFacts({ weather }: WeatherFactsProps) {
  return (
    <ul className={styles.facts}>
      <li>
        <Badge label={formatTemperatureRange(weather)} />
      </li>
      <li>
        <Badge label={formatRainChance(weather)} />
      </li>
    </ul>
  );
}
