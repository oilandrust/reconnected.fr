import Article from '@/components/Article';
import ArticleIndex from '@/components/ArticleIndex';
import Calendly from '@/components/Calendly';
import Cards from '@/components/Cards';
import Checklist from '@/components/Checklist';
import Contact from '@/components/Contact';
import Cta from '@/components/Cta';
import Facts from '@/components/Facts';
import Faq from '@/components/Faq';
import Hero, { HeroMain } from '@/components/Hero';
import Notice from '@/components/Notice';
import Pricing from '@/components/Pricing';
import Quotes from '@/components/Quotes';
import Split from '@/components/Split';
import Steps from '@/components/Steps';
import Testimonials from '@/components/Testimonials';
import Timeline from '@/components/Timeline';

export const markdownComponents = {
  hero: Hero,
  'hero-main': HeroMain,
  checklist: Checklist,
  split: Split,
  facts: Facts,
  cards: Cards,
  steps: Steps,
  pricing: Pricing,
  timeline: Timeline,
  faq: Faq,
  testimonials: Testimonials,
  quotes: Quotes,
  notice: Notice,
  cta: Cta,
  calendly: Calendly,
  contact: Contact,
  article: Article,
  articles: ArticleIndex,
};
