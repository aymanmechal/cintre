import type { ReactNode } from 'react';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import { InstallAppButton } from '../components/InstallAppButton/InstallAppButton';
import { MeSectionBlock } from '../components/MeSectionBlock/MeSectionBlock';
import { MeSection } from '../constants/meLinks';
import { useMeSections } from '../hooks/useMeSections';
import styles from './MePage.module.css';

interface MePageProps {
  /** Pastille posée à côté de « Mon compte » (ex. « Connecté »). */
  accountStatus?: ReactNode;
}

export function MePage({ accountStatus = null }: MePageProps) {
  const sections = useMeSections(accountStatus);

  return (
    <section>
      <title>{formatPageTitle('Moi')}</title>
      <PageHeader
        title="Moi"
        subtitle="Ton style, tes chiffres et tes réglages, au même endroit."
      />
      <div className={styles.sections}>
        {sections.map((view) => (
          <MeSectionBlock key={view.section} view={view}>
            {view.section === MeSection.Settings && <InstallAppButton />}
          </MeSectionBlock>
        ))}
      </div>
    </section>
  );
}
