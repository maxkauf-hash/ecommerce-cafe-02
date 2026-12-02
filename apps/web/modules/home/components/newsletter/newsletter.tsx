import { Button } from '@/modules/cores/components/ui/button';
import styles from './newsletter.module.css';

import { Typography } from '@/modules/cores/components/ui/typography/typography';

export function Newsletter() {
  return (
    <section className={styles.newsletter}>
      <div className={styles.layout}>
        <Typography variant="h2" color="white">
          -10 % sur votre première commande et nos conseils d'extraction
        </Typography>
        <Typography variant="bodyBase" color="white">
          Recevez une fois par mois nos nouveaux lots de café de spécialité, nos recettes barista et
          les nouvelles de nos coopératives partenaires.
        </Typography>
        <form>
          <input type="email" placeholder="Votre email" className="text-muted" />
          <Button size="lg">
            <Typography as="span" variant="uiButton" className="uppercase">
              S&apos;inscrire
            </Typography>
          </Button>
        </form>
        <Typography as="p" variant="bodySmall" color="white">
          Désinscription en un clic. Aucun spam, promis
        </Typography>
      </div>
    </section>
  );
}
