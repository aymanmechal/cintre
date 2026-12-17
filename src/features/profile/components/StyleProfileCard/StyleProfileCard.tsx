import { CaretRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { OCCASION_LABELS } from '../../../../entities/outfit/constants/occasions';
import {
  PIECE_COLOR_LABELS,
  PIECE_COLOR_SWATCHES,
} from '../../../../entities/piece/constants/colors';
import { buildEditPieceUrl } from '../../../../shared/routes';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import { formatBrand } from '../../../../shared/utils/format';
import { RISK_DESCRIPTIONS, RISK_ICONS, RISK_TITLES } from '../../constants/profile';
import type { StyleProfile } from '../../types/profile';
import styles from './StyleProfileCard.module.css';

interface StyleProfileCardProps {
  profile: StyleProfile;
}

export function StyleProfileCard({ profile }: StyleProfileCardProps) {
  const RiskIcon = RISK_ICONS[profile.risk];

  return (
    <div className={styles.profile}>
      <div className={styles.column}>
        <section className={styles.section} aria-labelledby="profile-risk">
          <h2 id="profile-risk" className={styles.title}>
            Ton style
          </h2>
          <div className={styles.card}>
            <div className={styles.risk}>
              <span className={styles.icon}>
                <RiskIcon weight="duotone" aria-hidden="true" />
              </span>
              <div>
                <p className={styles.big}>{RISK_TITLES[profile.risk]}</p>
                <p className={styles.hint}>{RISK_DESCRIPTIONS[profile.risk]}</p>
              </div>
            </div>
            {profile.favoriteOccasion && (
              <p className={styles.occasion}>
                Tu composes surtout pour : {OCCASION_LABELS[profile.favoriteOccasion].toLowerCase()}
                .
              </p>
            )}
          </div>
        </section>
        <section className={styles.section} aria-labelledby="profile-colors">
          <h2 id="profile-colors" className={styles.title}>
            Tes couleurs
          </h2>
          <ul className={`${styles.card} ${styles.colors}`}>
            {profile.topColors.map(({ color, share }) => (
              <li key={color} className={styles.color}>
                <span
                  className={styles.swatch}
                  style={{ background: PIECE_COLOR_SWATCHES[color] }}
                  aria-hidden="true"
                />
                <span>{PIECE_COLOR_LABELS[color]}</span>
                <strong className={styles.share}>{share} %</strong>
                <span className={styles.bar} aria-hidden="true">
                  <span style={{ width: `${share}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className={styles.section} aria-labelledby="profile-pieces">
        <h2 id="profile-pieces" className={styles.title}>
          Tes pièces fétiches
        </h2>
        <ul className={styles.list}>
          {profile.favoritePieces.map(({ piece }) => (
            <li key={piece.id}>
              <Link to={buildEditPieceUrl(piece.id)} className={styles.row}>
                <span className={styles.thumb}>
                  <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
                </span>
                <span className={styles.text}>
                  <span className={styles.pieceName}>{piece.title}</span>
                  <span className={styles.pieceBrand}>{formatBrand(piece.brand)}</span>
                </span>
                <CaretRightIcon className={styles.caret} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
