'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * "Get the FixNG app" bar at the very top of the PUBLIC pages (home, search, login, register, about…).
 *
 * HIDDEN BY DEFAULT. It only renders when one of these is true:
 *   1. NEXT_PUBLIC_SHOW_APP_BANNER=true   (set on Vercel when the app is published — everyone sees it)
 *   2. Preview mode: open any page with  ?app=1  — only that browser sees it (saved in localStorage).
 *      Open  ?app=0  to turn the preview off again.
 *
 * Link: NEXT_PUBLIC_PLAYSTORE_URL, or the Play Store page of the app's Android package.
 */
const PLAY_URL =
  process.env.NEXT_PUBLIC_PLAYSTORE_URL || 'https://play.google.com/store/apps/details?id=com.ematech81.fixng';
const FORCE_ON = process.env.NEXT_PUBLIC_SHOW_APP_BANNER === 'true';
const BAR_H = 40;                                  // px — must match h-10 below
const PREVIEW_KEY = 'fixng-app-bar-preview';
const DISMISS_KEY = 'fixng-app-bar-dismissed';
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const PRIVATE_AREAS = ['/admin', '/artisan', '/customer'];   // logged-in areas keep their own layout

export default function AppDownloadBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState(false);

  // Decide once per page change whether the bar shows
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('app');
      if (q === '1') localStorage.setItem(PREVIEW_KEY, '1');
      if (q === '0') localStorage.removeItem(PREVIEW_KEY);
      const previewOn = localStorage.getItem(PREVIEW_KEY) === '1';
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
      const dismissed = Date.now() - dismissedAt < DISMISS_MS;
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);   // no Play Store on iOS
      const privateArea = PRIVATE_AREAS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
      setPreview(previewOn && !FORCE_ON);
      setVisible((FORCE_ON || previewOn) && !dismissed && !isIos && !privateArea);
    } catch {
      setVisible(false);
    }
  }, [pathname]);

  // The page headers are fixed to the top, so tell them how much room the bar still takes while scrolling
  useEffect(() => {
    const root = document.documentElement;
    if (!visible) { root.style.setProperty('--app-bar', '0px'); return; }
    const update = () => root.style.setProperty('--app-bar', `${Math.max(0, BAR_H - window.scrollY)}px`);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => { window.removeEventListener('scroll', update); root.style.setProperty('--app-bar', '0px'); };
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setVisible(false);
  };

  return (
    <div className="relative z-[60] h-10 flex items-center justify-center gap-3 px-10 text-white text-[13px] font-semibold"
      style={{ background: 'linear-gradient(90deg,#1E3A8A,#2563EB,#4F46E5)' }}>
      <span className="material-symbols-outlined hidden sm:block" style={{ fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>android</span>
      <span className="truncate">
        Get the FixNG app{preview ? ' (preview)' : ''}
      </span>
      <a href={PLAY_URL} target="_blank" rel="noopener noreferrer"
        className="flex-shrink-0 bg-white text-[#1E3A8A] rounded-full px-3 py-1 text-[12px] font-extrabold hover:bg-blue-50 transition-colors">
        Get it on Google Play
      </a>
      <button onClick={dismiss} aria-label="Close" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/15">
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
      </button>
    </div>
  );
}
