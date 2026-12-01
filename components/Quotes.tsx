'use client';

import { useEffect, useRef, useState } from 'react';
import type { MarkdownBlockProps } from '@lefolio/engine/markdown';
import { parseTestimonials } from '../lib/parse';
import { useSite } from '../lib/site';
import { Md } from './ui';

const AUTO_MS = 6000;
const SLIDE_MS = 550;

const LABELS = {
  fr: { region: 'Témoignages', prev: 'Témoignage précédent', next: 'Témoignage suivant' },
  en: { region: 'Testimonials', prev: 'Previous quote', next: 'Next quote' },
};

/** `### Name` + `> short quote` → centered quotes that rotate on their own. */
export default function Quotes({ content }: MarkdownBlockProps) {
  const { lang } = useSite();
  const labels = LABELS[lang];
  const { items } = parseTestimonials(content);
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [animated, setAnimated] = useState(false);
  const indexRef = useRef(0);
  const pausedRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);

  indexRef.current = index;

  const go = (delta: 1 | -1) => {
    if (count < 2) return;
    const current = indexRef.current;
    window.clearTimeout(timerRef.current);
    setAnimated(true);
    setDir(delta);
    setLeaving(current);
    setIndex((current + delta + count) % count);
    timerRef.current = window.setTimeout(() => setLeaving(null), SLIDE_MS);
  };

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!pausedRef.current) go(1);
    }, AUTO_MS);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  if (count === 0) return null;

  return (
    <section className="rc-block rc-quotes">
      <div
        className="rc-container rc-container--narrow rc-quotes__carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.region}
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
        onFocusCapture={() => (pausedRef.current = true)}
        onBlurCapture={() => (pausedRef.current = false)}
      >
        {count > 1 ? (
          <button type="button" className="rc-quotes__nav" onClick={() => go(-1)} aria-label={labels.prev}>
            <span aria-hidden="true">‹</span>
          </button>
        ) : null}

        <div
          className="rc-quotes__stage"
          aria-live="off"
          data-dir={dir === 1 ? 'next' : 'prev'}
          data-animated={animated ? '' : undefined}
        >
          {items.map((entry, i) => (
            <figure
              key={entry.name}
              className={`rc-quotes__item${i === index ? ' is-active' : ''}${i === leaving ? ' is-leaving' : ''}`}
              aria-hidden={i !== index}
            >
              <blockquote className="rc-quotes__text">
                <Md content={entry.quote} />
              </blockquote>
              <figcaption className="rc-quotes__name">{entry.name}</figcaption>
            </figure>
          ))}
        </div>

        {count > 1 ? (
          <button type="button" className="rc-quotes__nav" onClick={() => go(1)} aria-label={labels.next}>
            <span aria-hidden="true">›</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
