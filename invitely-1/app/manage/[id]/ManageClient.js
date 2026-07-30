"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getTheme } from "../../../lib/themes";
import { formatSlotFull } from "../../../lib/format";
import styles from "./manage.module.css";

export default function ManageClient({ id }) {
  const params = useSearchParams();
  const key = params.get("key");

  const [state, setState] = useState("loading"); // loading | ready | error
  const [invite, setInvite] = useState(null);
  const [responses, setResponses] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    if (!key) {
      setState("error");
      return;
    }
    try {
      const res = await fetch(`/api/invites/${id}/responses?key=${encodeURIComponent(key)}`);
      if (!res.ok) throw new Error("unauthorized");
      const data = await res.json();
      setInvite(data.invite);
      setResponses(data.responses || []);
      setLastUpdated(new Date());
      setState("ready");
    } catch {
      setState("error");
    }
  }, [id, key]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 6000);
    return () => clearInterval(interval);
  }, [load]);

  if (state === "loading") {
    return <main className={styles.center}>Chargement…</main>;
  }
  if (state === "error" || !invite) {
    return (
      <main className={styles.center}>
        <p>Impossible d&rsquo;accéder à ce suivi. Vérifie que tu utilises bien le lien de gestion reçu à la création.</p>
      </main>
    );
  }

  const theme = getTheme(invite.theme);

  return (
    <main className={styles.page} style={{ background: theme.bg }}>
      <div className={styles.inner}>
        <p className={styles.eyebrow} style={{ color: theme.primary }}>
          SUIVI &middot; {theme.label.toUpperCase()}
        </p>
        <h1 className={styles.title} style={{ fontFamily: theme.fontDisplay, color: theme.ink }}>
          {invite.question || "Ton invitation"}
        </h1>
        {invite.location && <p className={styles.sub}>{invite.location}</p>}

        <div className={styles.statusRow}>
          <span className={styles.count} style={{ background: theme.primary }}>
            {responses.length}
          </span>
          <span>
            {responses.length === 0
              ? "Aucune réponse pour le moment"
              : responses.length === 1
              ? "1 personne a confirmé"
              : `${responses.length} personnes ont confirmé`}
          </span>
        </div>

        {responses.length === 0 && (
          <p className={styles.waiting}>
            Cette page se met à jour automatiquement dès que quelqu&rsquo;un répond &mdash; laisse-la
            ouverte, ou reviens plus tard sur ce même lien.
          </p>
        )}

        {responses.length > 0 && (
          <ul className={styles.list}>
            {responses
              .slice()
              .sort((a, b) => a.respondedAt - b.respondedAt)
              .map((r, i) => (
                <li key={`${r.name}-${r.respondedAt}-${i}`} className={styles.item}>
                  <span className={styles.itemName} style={{ color: theme.ink }}>
                    {r.name}
                  </span>
                  <span className={styles.itemSlot}>{r.slot ? formatSlotFull(r.slot) : "—"}</span>
                </li>
              ))}
          </ul>
        )}

        {lastUpdated && (
          <p className={styles.updated}>
            Dernière mise à jour : {lastUpdated.toLocaleTimeString("fr-FR")}
          </p>
        )}
      </div>
    </main>
  );
}
