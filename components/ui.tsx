'use client';

import Link from 'next/link';
import type { MouseEvent, ReactNode } from 'react';
import { MarkdownBody } from '@lefolio/engine/markdown';
import { isCalComUrl, openCalBooking } from '../lib/calcom';
import { goatClickForCta } from '../lib/goatcounter';
import type { BlockImage, MdLink } from '../lib/parse';
import { useSite } from '../lib/site';

/** Render a markdown fragment (no nested `:::` processing). */
export function Md({ content, className }: { content: string; className?: string }) {
  if (!content.trim()) return null;
  return (
    <div className={className ? `rc-md ${className}` : 'rc-md'}>
      <MarkdownBody
        content={content}
        preprocessColumnBlocks={false}
        preprocessComponentBlocks={false}
      />
    </div>
  );
}

export function SmartLink({
  href,
  className,
  children,
  onClick,
  /** Override GoatCounter event name; omit to auto-tag booking/discovery CTAs. */
  goatClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  goatClick?: string;
}) {
  const site = useSite();
  const target = site.href(href);
  const tracked = goatClick ?? goatClickForCta(href, site.pathname) ?? goatClickForCta(target, site.pathname);
  const goatProps = tracked ? { 'data-goatcounter-click': tracked } : {};
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isCalComUrl(target)) {
      event.preventDefault();
      openCalBooking(target);
    }
    onClick?.();
  };

  if (/^(https?:|mailto:|tel:)/i.test(target) || target.startsWith('#')) {
    const external = /^https?:/i.test(target) && !isCalComUrl(target);
    return (
      <a
        href={target}
        className={className}
        onClick={handleClick}
        {...goatProps}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...(isCalComUrl(target) ? { rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className} onClick={onClick} {...goatProps}>
      {children}
    </Link>
  );
}

/** First link = primary button, others = secondary — unless `primaryFirst` is false. */
export function Actions({
  actions,
  align = 'start',
  tone = 'light',
  primaryFirst = true,
}: {
  actions: MdLink[];
  align?: 'start' | 'center';
  tone?: 'light' | 'dark';
  /** When false, every action is a ghost (secondary) button. */
  primaryFirst?: boolean;
}) {
  if (actions.length === 0) return null;
  return (
    <div className={`rc-actions rc-actions--${align} rc-actions--${tone}`}>
      {actions.map((action, index) => (
        <SmartLink
          key={`${action.href}-${action.text}`}
          href={action.href}
          className={primaryFirst && index === 0 ? 'rc-button' : 'rc-button rc-button--ghost'}
        >
          {action.text}
        </SmartLink>
      ))}
    </div>
  );
}

export function Figure({
  image,
  className,
  priority = false,
  /** Optional closer crop for small screens (e.g. hero thumbnail). */
  mobileSrc,
  mobileMaxWidth = 860,
}: {
  image: BlockImage;
  className?: string;
  priority?: boolean;
  mobileSrc?: string;
  mobileMaxWidth?: number;
}) {
  const site = useSite();
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt={site.alt(image)}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
    />
  );

  return (
    <figure className={className ? `rc-figure ${className}` : 'rc-figure'}>
      {mobileSrc ? (
        <picture>
          <source media={`(max-width: ${mobileMaxWidth}px)`} srcSet={mobileSrc} />
          {img}
        </picture>
      ) : (
        img
      )}
    </figure>
  );
}

export function SectionTitle({ children, centered = false }: { children: ReactNode; centered?: boolean }) {
  return <h2 className={centered ? 'rc-h2 rc-h2--center' : 'rc-h2'}>{children}</h2>;
}

/** Headings in content may contain inline markdown (`**`, `*`). */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
        return part;
      })}
    </>
  );
}
