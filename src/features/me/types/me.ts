import type { ReactNode } from 'react';
import type { MeLink, MeSection } from '../constants/meLinks';

export interface MeLinkView extends MeLink {
  count: number;
  status: ReactNode;
}

export interface MeSectionView {
  section: MeSection;
  title: string;
  links: readonly MeLinkView[];
}
