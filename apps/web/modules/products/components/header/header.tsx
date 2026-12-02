import styles from './header.module.css';

export function Header() {
  return (
    <header className={styles.headerProducts}>
      <p>Accueil / Nos Cafés</p>
      <h1>Tous nos cafés de spécialité</h1>
      <p>
        Torréfiés chaque semaine dans notre atelier. 100 % biologiques, équitables et traçables
        jusqu'à la parcelle.
      </p>
    </header>
  );
}
