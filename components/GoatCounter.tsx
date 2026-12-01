'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { useSite } from '../lib/site';

declare global {
  interface Window {
    goatcounter?: {
      count: (vars?: Record<string, unknown>) => void;
      bind_events: () => void;
    };
  }
}

/** Privacy-friendly, cookieless pageviews (`analytics.goatcounter` in config.yaml). */
export default function GoatCounter() {
  const { config, pathname } = useSite();
  const endpoint = config.analytics?.goatcounter?.trim();

  // Re-bind `data-goatcounter-click` handlers after client navigations (SPA).
  useEffect(() => {
    window.goatcounter?.bind_events?.();
  }, [pathname]);

  if (!endpoint) return null;

  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter={endpoint}
      strategy="afterInteractive"
      async
      onLoad={() => window.goatcounter?.bind_events?.()}
    />
  );
}
