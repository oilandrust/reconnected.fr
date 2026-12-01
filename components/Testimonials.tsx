'use client';

import type { MarkdownBlockProps } from '@lefolio/engine/markdown';
import { parseTestimonials } from '../lib/parse';
import { InlineText, Md, SectionTitle } from './ui';

/** `### Name` + `> quote` → a two-column grid of quotes. */
export default function Testimonials({ content }: MarkdownBlockProps) {
  const { title, intro, items } = parseTestimonials(content);
  if (items.length === 0) return null;

  return (
    <section className="rc-block rc-testimonials">
      <div className="rc-container rc-container--narrow">
        {title ? (
          <SectionTitle centered>
            <InlineText text={title} />
          </SectionTitle>
        ) : null}
        <Md content={intro} className="rc-lead rc-lead--center rc-testimonials__intro" />

        <ul className="rc-testimonials__grid">
          {items.map((entry) => (
            <li key={entry.name}>
              <figure className="rc-quote">
                <blockquote className="rc-quote__text">
                  <Md content={entry.quote} />
                </blockquote>
                <figcaption className="rc-quote__name">{entry.name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
