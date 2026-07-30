"use client";

import Seal from "./Seal";
import styles from "./Envelope.module.css";

export default function Envelope({ theme, opening = false, onOpen, prompt }) {
  return (
    <button
      type="button"
      className={`${styles.wrap} ${opening ? styles.opening : ""}`}
      onClick={onOpen}
      aria-label={prompt || "Ouvrir l'invitation"}
      style={{
        "--paper": theme.paper,
        "--subtle": theme.subtle,
        "--primary": theme.primary,
        "--primary-dark": theme.primaryDark,
        "--accent": theme.accent,
      }}
    >
      <span className={styles.envelope}>
        <span className={styles.flap} />
        <span className={styles.body} />
        <span className={styles.seal}>
          <Seal type={theme.seal} size={26} color="#fff" />
        </span>
      </span>
      <span className={styles.prompt} style={{ fontFamily: theme.fontBody }}>
        {prompt || "Toucher pour ouvrir"}
      </span>
    </button>
  );
}
