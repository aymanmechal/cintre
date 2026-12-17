import { CloudCheckIcon, SparkleIcon, TShirtIcon, type Icon } from '@phosphor-icons/react';

export interface WelcomePromise {
  icon: Icon;
  text: string;
}

export const WELCOME_PROMISES: readonly WelcomePromise[] = [
  { icon: TShirtIcon, text: 'Toutes tes pièces au même endroit' },
  { icon: SparkleIcon, text: 'Des tenues composées en deux clics' },
  { icon: CloudCheckIcon, text: 'Tout est synchronisé sur tes appareils' },
];
