'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAppDownload } from './useAppDownload';

/**
 * Full-width "Get the FixNG app" strip at the very top of the PUBLIC pages (phones and desktops).
 * Hidden unless the app link is switched on — see useAppDownload.
 */
const BAR_H = 40;                                  // px — must match h-10 below
const PRIVATE_AREAS = ['/admin', '/artisan', '/customer'];   // logged-in areas keep their own layout

export default function AppDownloadBar() {
  const pathname = usePathname();
  const { visible: on, preview, dismiss, url } = useAppDownload();
  const privateArea = PRIVATE_AREAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const visible = on && !privateArea;

  // Fixed headers sit under the strip; tell them how much room it still takes while scrolling
  useEffect(() => {
    const root = document.documentElement;
    if (!visible) { root.style.setProperty('--app-bar', '0px'); return; }
    const update = () => root.style.setProperty('--app-bar', `${Math.max(0, BAR_H - window.scrollY)}px`);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      root.style.setProperty('--app-bar', '0px');
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="flex relative z-[60] h-10 items-center justify-center gap-2 sm:gap-3 pl-3 pr-10 text-[#3B2A00] text-[13px] font-bold"
      style={{ background: 'linear-gradient(90deg,#F5B700,#FFD700,#F5B700)' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>android</span>
      <span className="truncate">Get the FixNG app{preview ? ' (preview)' : ''}</span>
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="flex-shrink-0 bg-[#1E3A8A] text-white rounded-full px-3 py-1 text-[12px] font-extrabold hover:bg-[#1E40AF] transition-colors">
        <span className="sm:hidden">Install</span><span className="hidden sm:inline">Get it on Google Play</span>
      </a>
      <button onClick={dismiss} aria-label="Close" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-black/10">
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
      </button>
    </div>
  );
}
