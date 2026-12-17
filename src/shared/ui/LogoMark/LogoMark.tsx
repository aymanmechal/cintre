interface LogoMarkProps {
  className?: string;
}

/** Le logo Cintré (cintre), décoratif : le texte voisin porte le nom. */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg className={className} viewBox="0 0 256 256" aria-hidden="true">
      <rect width="256" height="256" rx="58" fill="var(--logo-bg)" />
      <path
        transform="translate(0 26)"
        d="M66 178 Q78 96 128 56 Q178 96 190 178"
        fill="none"
        stroke="var(--logo-a)"
        strokeWidth="38"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        transform="translate(0 12)"
        d="M128 62 V52 C128 40 120 34 120 26 C120 16 128 12 136 12 C144 12 150 18 150 26"
        fill="none"
        stroke="#ff6b45"
        strokeWidth="16"
        strokeLinecap="round"
      />
    </svg>
  );
}
