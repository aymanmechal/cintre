const FAVICON_SERVICE = 'https://www.google.com/s2/favicons';
const FAVICON_SIZE = 128;

export function toShopDomain(shopUrl: string): string {
  return new URL(shopUrl).hostname.replace(/^(www2?|shop|fr)\./, '');
}

export function buildShopLogoUrl(shopUrl: string): string {
  return `${FAVICON_SERVICE}?domain=${toShopDomain(shopUrl)}&sz=${FAVICON_SIZE}`;
}
