import {
  CoatHangerIcon,
  ThermometerSimpleIcon,
  UmbrellaIcon,
  type Icon,
} from '@phosphor-icons/react';
import { NO_JACKET_TIP, RAIN_TIP } from '../../constants/weather';
import type { WeatherSummary } from '../../types/weather';
import { buildWeatherTips } from '../../utils/weatherMessages';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import styles from './WeatherTips.module.css';

const TIP_ICONS: Partial<Record<string, Icon>> = {
  [RAIN_TIP]: UmbrellaIcon,
  [NO_JACKET_TIP]: CoatHangerIcon,
};

interface WeatherTipsProps {
  weather: WeatherSummary;
}

export function WeatherTips({ weather }: WeatherTipsProps) {
  const { items } = useWardrobe();

  return (
    <ul className={styles.tips}>
      {buildWeatherTips(weather, items).map((tip) => {
        const Icon = TIP_ICONS[tip] ?? ThermometerSimpleIcon;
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
