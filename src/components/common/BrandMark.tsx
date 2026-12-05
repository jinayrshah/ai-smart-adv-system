import React from 'react';

/** The KhetMitra logo: a sprout on a forest tile. Same drawing as public/favicon.svg. */
export const Logo: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
    <rect width="64" height="64" rx="14" fill="var(--color-accent)" />
    <path d="M32 52V30" stroke="var(--color-brand)" strokeWidth="4" strokeLinecap="round" />
    <path d="M32 34c0-9 6-15 16-15 0 10-6 15-16 15z" fill="var(--color-brand)" />
    <path d="M32 40c0-8-5-13-14-13 0 8 5 13 14 13z" fill="var(--color-brand)" opacity=".75" />
    <path d="M16 52h32" stroke="var(--color-brand)" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const APP_NAME = 'KhetMitra';

export const BrandMark: React.FC<{ size?: 'md' | 'lg'; tagline?: string }> = ({ size = 'md', tagline }) => (
  <span className="flex items-center gap-2.5">
    <Logo size={size === 'lg' ? 40 : 32} />
    <span className="flex flex-col leading-tight text-left">
      <span className={`${size === 'lg' ? 'text-xl' : 'text-lg'} font-semibold`}>{APP_NAME}</span>
      {tagline && <span className="text-sm text-white/75">{tagline}</span>}
    </span>
  </span>
);
