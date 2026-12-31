import { useId } from "react";

/**
 * Fire Arena logo mark — "FA Apex" (owner-chosen option 3, 30 Dec 2026).
 * Geometric F + A monogram badge with a flame apex. Pure vector paths
 * (no font dependency), readable at favicon size and on light/dark themes.
 * Wordmark text beside the mark stays live text from BRAND_NAME_PARTS.
 */
export function BrandMark({ className = "h-8 w-8", x, y, width, height }: { className?: string; x?: number; y?: number; width?: number; height?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fire = `fa-fire-${uid}`;
  const fireEdge = `fa-fire-edge-${uid}`;
  const gold = `fa-gold-${uid}`;
  const ink = `fa-ink-${uid}`;
  return (
    <svg viewBox="0 0 200 200" className={className} x={x} y={y} width={width} height={height} aria-hidden="true" focusable="false" role="presentation">
      <defs>
        <linearGradient id={fire} x1="0" y1="1" x2="0.7" y2="0">
          <stop offset="0" stopColor="#E63A12" />
          <stop offset="0.55" stopColor="#FF7A18" />
          <stop offset="1" stopColor="#FFC53D" />
        </linearGradient>
        <linearGradient id={fireEdge} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFC53D" />
          <stop offset="0.5" stopColor="#FF7A18" />
          <stop offset="1" stopColor="#D92B0F" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE29A" />
          <stop offset="0.45" stopColor="#F5B83D" />
          <stop offset="1" stopColor="#C46A12" />
        </linearGradient>
        <linearGradient id={ink} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#232936" />
          <stop offset="1" stopColor="#0C0F16" />
        </linearGradient>
      </defs>
      <rect x="20" y="20" width="160" height="160" rx="36" fill={`url(#${ink})`} stroke={`url(#${fireEdge})`} strokeWidth="6" />
      <rect x="33" y="33" width="134" height="134" rx="27" fill="none" stroke="#FFFFFF" strokeOpacity="0.10" strokeWidth="2" />
      <polygon points="46,158 46,44 112,44 101,66 70,66 70,88 98,88 89,108 70,108 70,158" fill={`url(#${fire})`} />
      <polygon points="84,158 124,44 164,158 138,158 124,112 106,158" fill={`url(#${gold})`} />
      <polygon points="108,94 140,94 147,114 101,114" fill="#0C0F16" />
      <path d="M124 28 c5 7 9 10 9 16 a9 9 0 1 1 -18 0 c0 -6 4 -9 9 -16Z" fill="#FFC53D" />
    </svg>
  );
}
