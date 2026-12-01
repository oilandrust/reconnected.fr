'use client';

import type { MarkdownBlockProps } from '@lefolio/engine/markdown';
import { parseHero } from '../lib/parse';
import { Actions, Figure, InlineText, Md } from './ui';

/** Keep single newlines in hero copy (markdown would otherwise collapse them). */
function keepNewlines(markdown: string): string {
  return markdown.replace(/([^\n])\n(?!\n)/g, '$1  \n');
}

/** Page opener. With an image: two columns (home, about); without: page header. */
export default function Hero({ content, main = false }: MarkdownBlockProps & { main?: boolean }) {
  const { eyebrow, title, subtitle, body, image, imageMobile, actions } = parseHero(content);
  const withImage = Boolean(image);

  return (
    <section
      className={`rc-block rc-hero${withImage ? ' rc-hero--media' : ''}${main ? ' rc-hero--main' : ''}`}
    >
      <div className="rc-container rc-hero__inner">
        <div className="rc-hero__copy">
          <div className="rc-hero__intro">
            {eyebrow ? <h1 className="rc-eyebrow">{eyebrow}</h1> : null}
            {title ? (
              eyebrow ? (
                <p className="rc-h1">
                  <InlineText text={title} />
                </p>
              ) : (
                <h1 className="rc-h1">
                  <InlineText text={title} />
                </h1>
              )
            ) : null}
            {subtitle ? (
              <p className="rc-hero__subtitle">
                <InlineText text={subtitle} />
              </p>
            ) : null}
          </div>
          <Md content={keepNewlines(body)} className="rc-hero__body" />
          <Actions actions={actions} />
        </div>
        {image ? (
          <div className="rc-hero__media">
            <Figure
              image={image}
              className="rc-figure--square"
              priority
              mobileSrc={imageMobile?.src}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** `::: hero-main` — the home page opener, with its own eyebrow and column styling. */
export function HeroMain({ content }: MarkdownBlockProps) {
  return <Hero content={content} main />;
}
