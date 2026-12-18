import { Season } from '../../../entities/piece/constants/seasons';
import { PieceSubtype } from '../../../entities/piece/constants/subtypes';

export const WEATHER_PLACE_STORAGE_KEY = 'cintre.weatherPlace';

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const MY_POSITION_NAME = 'Ma position';

export const COORDINATE_DECIMALS = 2;

export const FORECAST_HORIZON_DAYS = 16;

export const GEOLOCATION_TIMEOUT_MS = 10_000;

export const HOT_FROM_TEMPERATURE = 22;

export const COLD_BELOW_TEMPERATURE = 12;

export const COLD_FROM_MIN_TEMPERATURE = 8;

export const RAINY_FROM_PROBABILITY = 50;

export enum WeatherFeel {
  Hot = 'chaud',
  Mild = 'doux',
  Cold = 'froid',
}

export const WEATHER_FEEL_LABELS: Record<WeatherFeel, string> = {
  [WeatherFeel.Hot]: 'Il fait chaud',
  [WeatherFeel.Mild]: 'Il fait doux',
  [WeatherFeel.Cold]: 'Il fait froid',
};

export const WEATHER_FEEL_TIPS: Record<WeatherFeel, string> = {
  [WeatherFeel.Hot]: 'Pas de veste ni de pièces d’hiver aujourd’hui.',
  [WeatherFeel.Mild]: 'Une veste légère suffit.',
  [WeatherFeel.Cold]: 'Manteau et pull : on laisse de côté les pièces d’été.',
};

export const RAIN_TIP = 'Pluie probable : une veste, pas de chaussures d’été, pense au parapluie.';

export const NO_JACKET_TIP = 'Pense à une veste : il n’y en a pas dans ta garde-robe.';

export enum PieceFit {
  Good = 'bien',
  Poor = 'moins-bien',
  Never = 'jamais',
}

export const SEASON_FIT_BY_FEEL: Record<WeatherFeel, Partial<Record<Season, PieceFit>>> = {
  [WeatherFeel.Hot]: { [Season.Summer]: PieceFit.Good, [Season.Winter]: PieceFit.Never },
  [WeatherFeel.Mild]: { [Season.MidSeason]: PieceFit.Good },
  [WeatherFeel.Cold]: {
    [Season.Winter]: PieceFit.Good,
    [Season.MidSeason]: PieceFit.Good,
    [Season.Summer]: PieceFit.Never,
  },
};

export const SUBTYPE_FIT_BY_FEEL: Record<WeatherFeel, Partial<Record<PieceSubtype, PieceFit>>> = {
  [WeatherFeel.Hot]: {
    [PieceSubtype.TShirt]: PieceFit.Good,
    [PieceSubtype.TankTop]: PieceFit.Good,
    [PieceSubtype.Polo]: PieceFit.Good,
    [PieceSubtype.ShortSleeveShirt]: PieceFit.Good,
    [PieceSubtype.Shorts]: PieceFit.Good,
    [PieceSubtype.Sandals]: PieceFit.Good,
    [PieceSubtype.Sweatshirt]: PieceFit.Poor,
    [PieceSubtype.Joggers]: PieceFit.Poor,
    [PieceSubtype.Longsleeve]: PieceFit.Poor,
    [PieceSubtype.Sweater]: PieceFit.Never,
    [PieceSubtype.Cardigan]: PieceFit.Never,
    [PieceSubtype.Coat]: PieceFit.Never,
    [PieceSubtype.PufferJacket]: PieceFit.Never,
    [PieceSubtype.Boots]: PieceFit.Never,
  },
  [WeatherFeel.Mild]: {
    [PieceSubtype.Longsleeve]: PieceFit.Good,
    [PieceSubtype.Cardigan]: PieceFit.Good,
    [PieceSubtype.Sweatshirt]: PieceFit.Good,
    [PieceSubtype.Overshirt]: PieceFit.Good,
    [PieceSubtype.LightJacket]: PieceFit.Good,
    [PieceSubtype.Coat]: PieceFit.Poor,
    [PieceSubtype.PufferJacket]: PieceFit.Poor,
    [PieceSubtype.TankTop]: PieceFit.Poor,
  },
  [WeatherFeel.Cold]: {
    [PieceSubtype.Sweater]: PieceFit.Good,
    [PieceSubtype.Cardigan]: PieceFit.Good,
    [PieceSubtype.Sweatshirt]: PieceFit.Good,
    [PieceSubtype.Overshirt]: PieceFit.Good,
    [PieceSubtype.Coat]: PieceFit.Good,
    [PieceSubtype.PufferJacket]: PieceFit.Good,
    [PieceSubtype.Jeans]: PieceFit.Good,
    [PieceSubtype.Trousers]: PieceFit.Good,
    [PieceSubtype.Boots]: PieceFit.Good,
    [PieceSubtype.TShirt]: PieceFit.Poor,
    [PieceSubtype.Polo]: PieceFit.Poor,
    [PieceSubtype.LightJacket]: PieceFit.Poor,
    [PieceSubtype.TankTop]: PieceFit.Never,
    [PieceSubtype.FootballShirt]: PieceFit.Never,
    [PieceSubtype.ShortSleeveShirt]: PieceFit.Never,
    [PieceSubtype.Shorts]: PieceFit.Never,
    [PieceSubtype.Sandals]: PieceFit.Never,
  },
};

export const RAIN_SUBTYPE_FIT: Partial<Record<PieceSubtype, PieceFit>> = {
  [PieceSubtype.Raincoat]: PieceFit.Good,
  [PieceSubtype.Boots]: PieceFit.Good,
  [PieceSubtype.FootballShirt]: PieceFit.Never,
  [PieceSubtype.Sandals]: PieceFit.Never,
};

// Hauts qui ne se portent pas seuls par temps froid : écartés s'il n'y a aucune veste.
export const LIGHT_TOP_SUBTYPES: readonly PieceSubtype[] = [PieceSubtype.TShirt, PieceSubtype.Polo];

// Vestes à prendre d'abord, par ordre de préférence. Une autre veste vient ensuite si
// la météo en demande une (froid ou pluie).
export const JACKET_TIERS_BY_FEEL: Record<WeatherFeel, readonly (readonly PieceSubtype[])[]> = {
  [WeatherFeel.Hot]: [],
  [WeatherFeel.Mild]: [[PieceSubtype.LightJacket]],
  [WeatherFeel.Cold]: [[PieceSubtype.Coat, PieceSubtype.PufferJacket], [PieceSubtype.Raincoat]],
};

export const RAIN_JACKET_TIERS: readonly (readonly PieceSubtype[])[] = [[PieceSubtype.Raincoat]];

export enum WeatherError {
  LocationDenied = 'position-refusee',
  PlaceNotFound = 'lieu-introuvable',
  ForecastUnavailable = 'meteo-indisponible',
}

export const WEATHER_ERROR_MESSAGES: Record<WeatherError, string> = {
  [WeatherError.LocationDenied]: 'Position indisponible : tape plutôt le nom de ta ville.',
  [WeatherError.PlaceNotFound]: 'Ville introuvable (ou pas de connexion). Vérifie l’orthographe.',
  [WeatherError.ForecastUnavailable]: 'La météo ne répond pas pour le moment. Réessaie plus tard.',
};
