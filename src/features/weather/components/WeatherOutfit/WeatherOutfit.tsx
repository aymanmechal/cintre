import { CloudSunIcon, MapPinIcon } from '@phosphor-icons/react';
import { WEATHER_ERROR_MESSAGES, WeatherError } from '../../constants/weather';
import { useTodayForecast } from '../../hooks/useTodayForecast';
import { useWeatherPlace } from '../../hooks/useWeatherPlace';
import { formatWeatherFeel } from '../../utils/weatherMessages';
import { WeatherIdea } from '../WeatherIdea/WeatherIdea';
import { WeatherPlaceForm } from '../WeatherPlaceForm/WeatherPlaceForm';
import { WeatherFacts } from '../WeatherFacts/WeatherFacts';
import { WeatherTips } from '../WeatherTips/WeatherTips';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FormFeedback } from '../../../../shared/ui/FormFeedback/FormFeedback';
import { FeedbackTone } from '../../../../shared/ui/FormFeedback/feedbackTone';
import { useDisclosure } from '../../../../shared/hooks/useDisclosure';
import styles from './WeatherOutfit.module.css';

export function WeatherOutfit() {
  const { items } = useWardrobe();
  const { place, error, isSearching, locate, searchCity, forgetPlace } = useWeatherPlace();
  const { weather, isLoading, hasFailed } = useTodayForecast(place);
  const idea = useDisclosure();

  if (items.length === 0) return null;

  return (
    <section className={styles.card} aria-labelledby="weather-outfit-title">
      <header className={styles.header}>
        <CloudSunIcon className={styles.icon} weight="duotone" aria-hidden="true" />
        <div>
          <h2 id="weather-outfit-title" className={styles.title}>
            La tenue météo
          </h2>
          <p className={styles.status} aria-live="polite">
            {place === null && 'Choisis ton lieu pour une tenue adaptée au temps du jour.'}
            {place !== null && isLoading && `Je regarde le ciel à ${place.name}…`}
            {place !== null && weather !== null && `${formatWeatherFeel(weather)} à ${place.name}`}
          </p>
        </div>
      </header>
      {place === null && (
        <WeatherPlaceForm isSearching={isSearching} onLocate={locate} onSearch={searchCity} />
      )}
      {place !== null && weather !== null && (
        <div className={styles.report}>
          <WeatherFacts weather={weather} />
          <WeatherTips weather={weather} />
        </div>
      )}
      {error !== null && (
        <FormFeedback tone={FeedbackTone.Error}>{WEATHER_ERROR_MESSAGES[error]}</FormFeedback>
      )}
      {hasFailed && (
        <FormFeedback tone={FeedbackTone.Error}>
          {WEATHER_ERROR_MESSAGES[WeatherError.ForecastUnavailable]}
        </FormFeedback>
      )}
      {place !== null && (
        <div className={styles.actions}>
          {weather !== null && (
            <Button aria-expanded={idea.isOpen} onClick={idea.toggle}>
              {idea.isOpen ? 'Masquer la tenue' : 'Voir la tenue'}
            </Button>
          )}
          <Button variant={ButtonVariant.Quiet} size={ButtonSize.Small} onClick={forgetPlace}>
            <MapPinIcon aria-hidden="true" />
            Changer de lieu
          </Button>
        </div>
      )}
      {idea.isOpen && weather !== null && <WeatherIdea weather={weather} />}
    </section>
  );
}
