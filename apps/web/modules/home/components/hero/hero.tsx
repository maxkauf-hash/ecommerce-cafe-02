import { Badge } from '@/modules/cores/components/ui/badge';
import { Button } from '@/modules/cores/components/ui/button';
import Image from 'next/image';
import styles from './hero.module.css';
import { Typography } from '@/modules/cores/components/ui/typography/typography';
import { heroContent } from '../../src/constants/hero.constant';
import { HeroContent } from '../../src/interfaces/hero.interface';

export function Hero({ content = heroContent }: { content?: HeroContent }) {
  return (
    <section className={styles.hero}>
      <article>
        <Badge className="badge">{content.badge}</Badge>
        <Typography
          variant="h1"
          color="textPrimary"
          className="whitespace-pre-line"
        >
          {content.title}
        </Typography>
        <Typography variant="bodyLarge" color="muted" as="p">
          {content.subtitle}
        </Typography>
        <section className="flex gap-4">
          <Button variant="default">{content.primaryCta}</Button>
          <Button variant="outline" className="text-primary">
            {content.secondaryCta}
          </Button>
        </section>
      </article>
      <Image src="/hero.png" alt="Hero" width={680} height={480} className="object-cover" />
    </section>
  );
}
