import type { WeatherSummary, WeatherPlace } from '../../types/weather';
import { formatWeatherFeel } from '../../utils/weatherMessages';
import { WeatherFacts } from '../WeatherFacts/WeatherFacts';
import styles from './WeatherReport.module.css';

interface WeatherReportProps {
  place: WeatherPlace;
  weather: WeatherSummary;
}

export function WeatherReport({ place, weather }: WeatherReportProps) {
  return (
    <div className={styles.report} role="group" aria-label={`Météo à ${place.name}`}>
      <p className={styles.headline}>
        {formatWeatherFeel(weather)} à {place.name}
      </p>
      <WeatherFacts weather={weather} />
    </div>
  );
}
