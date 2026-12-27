'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAppDownload } from './useAppDownload';

/**
 * "Get the FixNG app" strip at the very top of the PUBLIC pages on tablets/desktops.
 * On phones the same link is a button inside the header instead (AppDownloadPill).
 * Hidden unless the app link is switched on — see useAppDownload.
 */
const BAR_H = 40;                                  // px — must match h-10 below
const PRIVATE_AREAS = ['/admin', '/artisan', '/customer'];   // logged-in areas keep their own layout

export default function AppDownloadBar() {
  const pathname = usePathname();
  const { visible: on, preview, dismiss, url } = useAppDownload();
  const privateArea = PRIVATE_AREAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const visible = on && !privateArea;

  // Fixed headers sit under the strip; tell them how much room it still takes while scrolling (desktop only)
  useEffect(() => {
    const root = document.documentElement;
    if (!visible) { root.style.setProperty('--app-bar', '0px'); return; }
    const update = () => {
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      root.style.setProperty('--app-bar', desktop ? `${Math.max(0, BAR_H - window.scrollY)}px` : '0px');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      root.style.setProperty('--app-bar', '0px');
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="hidden md:flex relative z-[60] h-10 items-center justify-center gap-3 px-10 text-white text-[13px] font-semibold"
      style={{ background: 'linear-gradient(90deg,#1E3A8A,#2563EB,#4F46E5)' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>android</span>
      <span className="truncate">Get the FixNG app{preview ? ' (preview)' : ''}</span>
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="flex-shrink-0 bg-white text-[#1E3A8A] rounded-full px-3 py-1 text-[12px] font-extrabold hover:bg-blue-50 transition-colors">
        Get it on Google Play
      </a>
      <button onClick={dismiss} aria-label="Close" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/15">
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
      </button>
    </div>
  );
}
