import type { ComponentType, ReactNode } from 'react';
import type { CatalogQuery } from '@monorepo/shared';
import type { HeroContent } from './hero.interface';

export type HomeSectionType =
  'hero' | 'bestSellers' | 'categories' | 'engagements' | 'testimonials' | 'newsletter';

type SectionProps<T extends HomeSectionType, P = Record<string, never>> = {
  type: T;
  variant: 'page' | 'card';
  component: ComponentType<P>;
  props?: P;
  fallBack?: ReactNode;
};

export type HomeSection =
  | SectionProps<'hero', { content?: HeroContent }>
  | SectionProps<'bestSellers', { query?: Partial<CatalogQuery> }>
  | SectionProps<'categories'>
  | SectionProps<'engagements'>
  | SectionProps<'testimonials'>
  | SectionProps<'newsletter'>;
