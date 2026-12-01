/** Event name for booking / discovery CTAs (includes pathname so reuse is distinguishable). */
export function goatClickForCta(href: string, pathname: string): string | undefined {
  if (href === '#booking' || href.includes('#booking')) return `cta-booking${pathname}`;
  if (href === '#discovery') return `cta-discovery${pathname}`;
  if (/cal\.com\/[^/]+\/premier-contact(?:\/|$|\?)/i.test(href)) return `cta-discovery${pathname}`;
  return undefined;
}

/** Event name for a Cal.com event option on the Contact booking chooser. */
export function goatClickForCalendar(href: string, pathname: string): string {
  const slug = href.split('/').filter(Boolean).pop()?.split('?')[0] || 'event';
  return `calendar-${slug}${pathname}`;
}
