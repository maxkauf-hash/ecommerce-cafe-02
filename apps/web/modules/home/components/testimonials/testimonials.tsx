import styles from './testimonials.module.css';

export function Testimonials() {
  return (
    <section className={styles.testimonials}>
      <header>
        <div className={styles.headerLeft}>
          <h2 className="titre-principal">Adopté par plus de 4 500 amateurs</h2>
          <p className="sous-titre">
            Des grains fraîchement torréfiés chaque semaine et livrés chez vous.
          </p>
        </div>

        <div className={styles.headerRight} aria-label="Note de 4,9 sur 5 sur 1 280 avis vérifiés">
          <div className="etoiles" aria-hidden="true">
            ★★★★★
          </div>
          <p className="note-avis">
            <strong>4,9/5</strong> sur 1 280 avis vérifiés
          </p>
        </div>
      </header>
      <div className={styles['temoignages-grille']}>
        <article className={styles['carte-avis']}>
          <div className={styles['carte-top']}>
            <span className={styles.etoiles} aria-hidden="true">
              ★★★★★
            </span>
            <span className={styles['badge-verifie']}>Achat vérifié</span>
          </div>

          <blockquote className={styles.citation}>
            « Le Speranza Classico est devenu notre rituel du matin. Une crema onctueuse, zéro
            amertume et la satisfaction d’un café vraiment équitable. »
          </blockquote>

          <footer className={styles['auteur-bloc']}>
            <img className="avatar" src="camille.jpg" alt="Camille Laurent" />
            <div className="auteur-infos">
              <p className="auteur-nom">Camille Laurent</p>
              <p className="auteur-role">Adepte du Speranza Classico</p>
            </div>
          </footer>
        </article>

        <article className={styles['carte-avis']}>
          <div className={styles['carte-top']}>
            <span className={styles.etoiles} aria-hidden="true">
              ★★★★★
            </span>
            <span className={styles['badge-verifie']}>Achat vérifié</span>
          </div>

          <blockquote className={styles.citation}>
            « Des notes florales et d’agrumes incroyables en extraction douce V60. On sent
            immédiatement la fraîcheur de la torréfaction artisanale dès l’ouverture du paquet. »
          </blockquote>

          <footer className={styles['auteur-bloc']}>
            <img className={styles.avatar} src="thomas.jpg" alt="Thomas Moreau" />
            <div className={styles['auteur-infos']}>
              <p className={styles['auteur-nom']}>Thomas Moreau</p>
              <p className={styles['auteur-role']}>Adepte de l’Éthiopie Yirgacheffe</p>
            </div>
          </footer>
        </article>

        <article className={styles['carte-avis']}>
          <div className={styles['carte-top']}>
            <span className={styles.etoiles} aria-hidden="true">
              ★★★★★
            </span>
            <span className={styles['badge-verifie']}>Achat vérifié</span>
          </div>

          <blockquote className={styles.citation}>
            « Des notes florales et d’agrumes incroyables en extraction douce V60. On sent
            immédiatement la fraîcheur de la torréfaction artisanale dès l’ouverture du paquet. »
          </blockquote>

          <footer className={styles['auteur-bloc']}>
            <img className={styles.avatar} src="thomas.jpg" alt="Thomas Moreau" />
            <div className={styles['auteur-infos']}>
              <p className={styles['auteur-nom']}>Thomas Moreau</p>
              <p className={styles['auteur-role']}>Adepte de l’Éthiopie Yirgacheffe</p>
            </div>
          </footer>
        </article>
      </div>
    </section>
  );
}
