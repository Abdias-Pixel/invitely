import Link from "next/link";
import Seal from "../components/Seal";
import { THEME_LIST } from "../lib/themes";
import styles from "./home.module.css";

const ROTATIONS = [-3, 2, -1.5, 3, -2.5];

export default function HomePage() {
  return (
    <main className={styles.wall}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>INVITELY</p>
        <h1 className={styles.title}>Des invitations qu&rsquo;on a envie d&rsquo;ouvrir</h1>
        <p className={styles.subtitle}>
          Choisis une enveloppe. Chaque style a sa propre couleur, sa propre écriture, son propre
          caractère &mdash; à toi de trouver celle qui ressemble à ton moment.
        </p>
      </header>

      <ul className={styles.grid}>
        {THEME_LIST.map((theme, i) => (
          <li key={theme.id} style={{ "--rot": `${ROTATIONS[i % ROTATIONS.length]}deg` }}>
            <Link href={`/create/${theme.id}`} className={styles.card}>
              <span
                className={styles.pin}
                style={{ background: theme.primary }}
                aria-hidden="true"
              />
              <span
                className={styles.cardEnvelope}
                style={{ background: theme.paper, borderColor: theme.subtle }}
              >
                <span className={styles.cardFlap} style={{ borderTopColor: theme.subtle }} />
                <span className={styles.cardSeal} style={{ background: theme.primary }}>
                  <Seal type={theme.seal} size={16} color="#fff" />
                </span>
              </span>
              <span className={styles.cardText}>
                <span className={styles.cardLabel} style={{ fontFamily: theme.fontDisplay, color: theme.ink }}>
                  {theme.label}
                </span>
                <span className={styles.cardTagline}>{theme.tagline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <footer className={styles.footer}>
        Aucune inscription requise &mdash; ton invitation devient un lien unique que tu partages
        toi-même.
      </footer>
    </main>
  );
}
