import Image from 'next/image';
import styles from './engagements.module.css';
import { Badge } from '@/modules/cores/components/ui/badge';
import { Button } from '@/modules/cores/components/ui/button';
import { Typography } from '@/modules/cores/components/ui/typography/typography';

export function Engagements() {
  return (
    <section>
      <div className={styles.grid}>
        <div className="relative w-full h-full">
          <Image
            src="/producteurs.png"
            alt="Producteurs"
            width={680}
            height={480}
            className="object-cover"
          />
        </div>
        <article>
          <Badge className="badge">100 % Arabica • Torréfaction artisanale</Badge>
          <Typography as="h2" variant="h2" color="textPrimary">
            Du producteur à votre tasse, <br /> sans compromis.
          </Typography>
          <Typography as="p" variant="bodyBase" color="muted">
            Nous travaillons en direct avec des coopératives certifiées biologiques en Éthiopie, au
            Pérou et en Colombie. Chaque lot est rémunéré au-dessus du cours du commerce équitable
            et torréfié lentement dans notre atelier.
          </Typography>
          <section className="flex justify-between items-center self-stretch">
            <div className="flex flex-col justify-end items-center gap-4">
              <Typography as="p" variant="h3" color="textPrimary">
                100%
              </Typography>
              <Typography as="p" variant="bodySmall" color="muted">
                Traçabilité directe
              </Typography>
            </div>
            <div className="flex flex-col justify-end items-center gap-4">
              <Typography as="p" variant="h3" color="textPrimary">
                25%
              </Typography>
              <Typography as="p" variant="bodySmall" color="muted">
                Revenu producteur
              </Typography>
            </div>
            <div className="flex flex-col justify-end items-center gap-4">
              <Typography as="p" variant="h3" color="textPrimary">
                O%
              </Typography>
              <Typography as="p" variant="bodySmall" color="muted">
                Plastique vierge
              </Typography>
            </div>
          </section>
          <section className="flex gap-4">
            <Button
              variant="outline"
              className="px-6 py-4 rounded-xl font-lexend text-base w-fit uppercase text-primary"
            >
              Découvrir nos producteurs
            </Button>
          </section>
        </article>
      </div>
    </section>
  );
}
