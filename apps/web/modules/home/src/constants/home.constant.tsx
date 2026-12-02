import { Hero } from '../../components/hero/hero';
import { BestSellers } from '../../components/best-sellers/best-sellers';
import { Categories } from '../../components/categories/categories';
import { Engagements } from '../../components/engagements/engagements';
import { Testimonials } from '../../components/testimonials/testimonials';
import { Newsletter } from '../../components/newsletter/newsletter';
import type { HomeSection } from '../interfaces/home.interface';
import { BestSellersSkeleton } from '../../components/best-sellers/best-sellers-skeleton';
import { CategoriesSkeleton } from '../../components/categories/categories-skeleton';

export const homeSections: HomeSection[] = [
  { type: 'hero', component: Hero, variant: 'page' },
  {
    type: 'bestSellers',
    component: BestSellers,
    variant: 'card',
    props: { query: { pageSize: 3 } },
    fallBack: <BestSellersSkeleton />,
  },
  { type: 'categories', component: Categories, variant: 'page', fallBack: <CategoriesSkeleton /> },
  { type: 'engagements', component: Engagements, variant: 'card' },
  { type: 'testimonials', component: Testimonials, variant: 'page' },
  { type: 'newsletter', component: Newsletter, variant: 'card' },
];
