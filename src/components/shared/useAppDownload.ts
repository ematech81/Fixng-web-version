'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Shared rules for the "Get the FixNG app" link (desktop strip + mobile header button).
 *
 * HIDDEN BY DEFAULT. It shows only when:
 *   1. NEXT_PUBLIC_SHOW_APP_BANNER=true   (set on Vercel when the app is published — everyone sees it)
 *   2. Preview mode: open any page with  ?app=1  ON THE DEVICE YOU TEST WITH (saved in that browser).
 *      Open  ?app=0  to turn the preview off again.
 * Never shown on iPhone/iPad (no Play Store there).
 */
export const PLAY_URL =
  process.env.NEXT_PUBLIC_PLAYSTORE_URL || 'https://play.google.com/store/apps/details?id=com.ematech81.fixng';
const FORCE_ON = process.env.NEXT_PUBLIC_SHOW_APP_BANNER === 'true';
const PREVIEW_KEY = 'fixng-app-bar-preview';
const DISMISS_KEY = 'fixng-app-bar-dismissed';
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

export function useAppDownload() {
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('app');
      if (q === '1') localStorage.setItem(PREVIEW_KEY, '1');
      if (q === '0') localStorage.removeItem(PREVIEW_KEY);
      const previewOn = localStorage.getItem(PREVIEW_KEY) === '1';
      const dismissed = Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_MS;
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
      setPreview(previewOn && !FORCE_ON);
      setVisible((FORCE_ON || previewOn) && !dismissed && !isIos);
    } catch {
      setVisible(false);
    }
  }, []);

  const dismiss = useCallback(() => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setVisible(false);
  }, []);

  return { visible, preview, dismiss, url: PLAY_URL };
}
