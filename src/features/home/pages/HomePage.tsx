import { DemoModeCard } from '../../demo/components/DemoModeCard/DemoModeCard';
import { FirstSteps } from '../components/FirstSteps/FirstSteps';
import { ForgottenSpotlight } from '../components/ForgottenSpotlight/ForgottenSpotlight';
import { HomeHero } from '../components/HomeHero/HomeHero';
import { HomeStats } from '../components/HomeStats/HomeStats';
import { TypeShortcuts } from '../components/TypeShortcuts/TypeShortcuts';
import { WeatherOutfit } from '../../weather/components/WeatherOutfit/WeatherOutfit';
import { formatPageTitle } from '../../../shared/utils/format';
import styles from './HomePage.module.css';

export function HomePage() {
  return (
    <div className={styles.page}>
      <title>{formatPageTitle('Accueil')}</title>
      <div className={styles.top}>
        <div className={styles.intro}>
          <HomeHero />
          <FirstSteps />
          <DemoModeCard />
        </div>
        <WeatherOutfit />
      </div>
      <HomeStats />
      <div className={styles.bottom}>
        <ForgottenSpotlight />
        <TypeShortcuts />
      </div>
    </div>
  );
}
