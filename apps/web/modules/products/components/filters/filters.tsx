import { Button } from '@/modules/cores/components/ui/button';
import styles from './filters.module.css';

export function Filters() {
  return (
    <section className={styles.filters}>
      <div className={styles.pills}>
        <Button variant="default" size="lg" className="rounded-full">
          Filtre 1
        </Button>
      </div>
      <div className={styles.sort}>Trier par</div>
    </section>
  );
}
