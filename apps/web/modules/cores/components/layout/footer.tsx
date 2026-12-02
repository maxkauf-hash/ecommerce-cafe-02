import Image from 'next/image';
import styles from './footer.module.css';

export function Footer() {
  return (
    <footer className="bg-[#2E1508] text-white w-full">
      <section className={styles.centered}>
        <div className={styles.content}>
          <div className={styles.col}>
            <Image src="/logo-footer.svg" alt="Logo Footer" width={100} height={100} />
            <p>
              Torréfaction artisanale de cafés de spécialité 100 % biologiques et issus du commerce
              équitable.
            </p>
            <Image src="/social.svg" alt="Socials" width={100} height={100} />
          </div>
          <div className={styles.col}>Colonne 2</div>
          <div className={styles.col}>Colonne 3</div>
          <div className={styles.col}>Colonne 4</div>
        </div>
      </section>
    </footer>
  );
}
