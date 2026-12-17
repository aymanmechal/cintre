import { ThermometerSimpleIcon, UmbrellaIcon } from '@phosphor-icons/react';
import { RAIN_TIP } from '../../constants/weather';
import type { WeatherSummary } from '../../types/weather';
import { buildWeatherTips } from '../../utils/weatherMessages';
import styles from './WeatherTips.module.css';

interface WeatherTipsProps {
  weather: WeatherSummary;
}

export function WeatherTips({ weather }: WeatherTipsProps) {
  return (
    <ul className={styles.tips}>
      {buildWeatherTips(weather).map((tip) => {
        const Icon = tip === RAIN_TIP ? UmbrellaIcon : ThermometerSimpleIcon;
        return (
          <li key={tip} className={styles.tip}>
            <Icon className={styles.icon} aria-hidden="true" />
            {tip}
          </li>
        );
      })}
    </ul>
  );
}
