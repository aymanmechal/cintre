import { ArrowUpRightIcon } from '@phosphor-icons/react';
import type { Shop } from '../../types/shop';
import { toShopDomain } from '../../utils/shopLogo';
import { ShopLogo } from './ShopLogo';
import styles from './ShopCard.module.css';

interface ShopCardProps {
  shop: Shop;
}

export function ShopCard({ shop }: ShopCardProps) {
  return (
    <a className={styles.card} href={shop.url} target="_blank" rel="noopener noreferrer">
      <ShopLogo shop={shop} />
      <span className={styles.text}>
        <span className={styles.name}>{shop.name}</span>
        <span className={styles.domain} aria-hidden="true">
          {toShopDomain(shop.url)}
        </span>
      </span>
      <ArrowUpRightIcon className={styles.open} aria-hidden="true" />
    </a>
  );
}
