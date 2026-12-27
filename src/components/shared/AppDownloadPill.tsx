'use client';

import { useAppDownload } from './useAppDownload';

/**
 * Mobile-only "Get the app" button that sits INSIDE the page header (next to the menu).
 * Renders nothing unless the app link is switched on (see useAppDownload).
 * compact = icon only, for the dashboard headers where space is tight.
 */
export default function AppDownloadPill({ compact = false, tone = 'dark' }: { compact?: boolean; tone?: 'dark' | 'light' }) {
  const { visible, url } = useAppDownload();
  if (!visible) return null;

  const colors = tone === 'light'
    ? 'bg-white text-[#1E3A8A] hover:bg-blue-50'                       // on the blue dashboard headers
    : 'bg-primary-container/40 text-primary hover:bg-primary-container/60';   // on the white public header

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Get the FixNG app on Google Play"
      className={`md:hidden flex-shrink-0 inline-flex items-center justify-center gap-1 rounded-full font-extrabold transition-colors ${colors} ${compact ? 'w-9 h-9' : 'px-3 py-1.5 text-[12px]'}`}>
      <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>android</span>
      {!compact && 'Get App'}
    </a>
  );
}
