import {
  ArchiveIcon,
  BookOpenIcon,
  ChartBarIcon,
  FloppyDiskIcon,
  GiftIcon,
  LinkSimpleIcon,
  MagicWandIcon,
  PaletteIcon,
  ShieldCheckIcon,
  StorefrontIcon,
  SuitcaseIcon,
  TrashIcon,
  UserCircleIcon,
  type Icon,
} from '@phosphor-icons/react';
import { AppFeature } from '../../../shared/constants/features';
import { ROUTES } from '../../../shared/routes';

export enum MeSection {
  Discover = 'discover',
  Settings = 'settings',
}

export enum MeCounter {
  Archive = 'archive',
  Trash = 'trash',
}

export interface MeLink {
  section: MeSection;
  to: string;
  icon: Icon;
  label: string;
  description: string;
  feature?: AppFeature;
  counter?: MeCounter;
  showsAccountStatus?: boolean;
}

export const ME_SECTIONS: readonly MeSection[] = Object.values(MeSection);

export const ME_SECTION_TITLES: Record<MeSection, string> = {
  [MeSection.Discover]: 'Ma garde-robe en un coup d’œil',
  [MeSection.Settings]: 'Mes réglages',
};

export const ME_LINKS: readonly MeLink[] = [
  {
    section: MeSection.Discover,
    feature: AppFeature.StyleProfile,
    to: ROUTES.styleProfile,
    icon: PaletteIcon,
    label: 'Mon style',
    description: 'Tes couleurs et tes pièces fétiches',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Stats,
    to: ROUTES.stats,
    icon: ChartBarIcon,
    label: 'Mes chiffres',
    description: 'Coût par port, budget, habitudes',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Wrapped,
    to: ROUTES.wrapped,
    icon: GiftIcon,
    label: 'Mon bilan',
    description: 'Tes pièces et couleurs stars',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Lookbook,
    to: ROUTES.lookbook,
    icon: BookOpenIcon,
    label: 'Mon lookbook',
    description: 'Toutes tes tenues à feuilleter',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Compatibility,
    to: ROUTES.compatibility,
    icon: LinkSimpleIcon,
    label: 'Mes associations',
    description: 'Les pièces qui vont ensemble',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Stylist,
    to: ROUTES.stylist,
    icon: MagicWandIcon,
    label: 'Mon styliste',
    description: 'Demande une tenue à l’IA',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Suitcase,
    to: ROUTES.suitcase,
    icon: SuitcaseIcon,
    label: 'Ma valise',
    description: 'Prépare un voyage sans rien oublier',
  },
  {
    section: MeSection.Discover,
    feature: AppFeature.Catalog,
    to: ROUTES.catalog,
    icon: StorefrontIcon,
    label: 'Catalogue',
    description: 'Les boutiques pour trouver ta prochaine pièce',
  },
  {
    section: MeSection.Settings,
    feature: AppFeature.Account,
    to: ROUTES.account,
    showsAccountStatus: true,
    icon: UserCircleIcon,
    label: 'Mon compte',
    description: 'Connexion et synchro entre appareils',
  },
  {
    section: MeSection.Settings,
    to: ROUTES.dataStatus,
    icon: ShieldCheckIcon,
    label: 'État de mes données',
    description: 'Ce qui est gardé, et où',
  },
  {
    section: MeSection.Settings,
    counter: MeCounter.Archive,
    to: ROUTES.archive,
    icon: ArchiveIcon,
    label: 'Archives',
    description: 'Les pièces vendues ou données',
  },
  {
    section: MeSection.Settings,
    counter: MeCounter.Trash,
    to: ROUTES.trash,
    icon: TrashIcon,
    label: 'Corbeille',
    description: '30 jours pour changer d’avis',
  },
  {
    section: MeSection.Settings,
    feature: AppFeature.Backup,
    to: ROUTES.backup,
    icon: FloppyDiskIcon,
    label: 'Sauvegarde',
    description: 'Exporter ou importer tes données',
  },
];
