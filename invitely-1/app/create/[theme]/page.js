"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getTheme } from "../../../lib/themes";
import styles from "./create.module.css";

function newSlot() {
  return { id: Math.random().toString(36).slice(2), date: "", time: "", detail: "" };
}

const GUEST_LIST_THEMES = new Set(["mariage", "amis"]);

export default function CreatePage({ params }) {
  const theme = getTheme(params.theme);
  const supportsGuestList = GUEST_LIST_THEMES.has(theme.id);

  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [eyebrow, setEyebrow] = useState(theme.defaultEyebrow);
  const [question, setQuestion] = useState(theme.defaultQuestion);
  const [location, setLocation] = useState("");
  const [note, setNote] = useState(theme.defaultConfirmNote);
  const [slots, setSlots] = useState([newSlot()]);
  const [customNo, setCustomNo] = useState("");
  const [guestList, setGuestList] = useState(supportsGuestList);
  const [creatorEmail, setCreatorEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { recipientLink, manageLink }
  const [copied, setCopied] = useState("");

  const canGenerate = useMemo(() => {
    const hasRecipientLabel = guestList || to.trim().length > 0;
    return hasRecipientLabel && slots.some((s) => s.date && s.time);
  }, [to, slots, guestList]);

  function updateSlot(id, field, value) {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  function addSlot() {
    setSlots((prev) => [...prev, newSlot()]);
  }

  function removeSlot(id) {
    setSlots((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  }

  async function handleGenerate() {
    if (!canGenerate) {
      setError(
        guestList
          ? "Ajoute au moins une date complète."
          : "Ajoute au moins le nom du/de la destinataire et une date complète."
      );
      return;
    }
    setError("");
    setSubmitting(true);
    const validSlots = slots.filter((s) => s.date && s.time);
    const payload = {
      theme: theme.id,
      to: to.trim(),
      from: from.trim(),
      eyebrow: eyebrow.trim(),
      question: question.trim(),
      location: location.trim(),
      note: note.trim(),
      slots: validSlots,
      noMessages: customNo
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      guestList,
      creatorEmail: creatorEmail.trim(),
    };

    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("failed");
      const { id, manageToken } = await res.json();
      const origin = window.location.origin;
      setResult({
        recipientLink: `${origin}/i/${id}`,
        manageLink: `${origin}/manage/${id}?key=${manageToken}`,
      });
    } catch {
      setError("La création a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy(which, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  return (
    <main className={styles.page} style={{ background: theme.bg }}>
      <div className={styles.inner}>
        <Link href="/" className={styles.back}>
          ← Changer d'enveloppe
        </Link>

        <p className={styles.eyebrowLabel} style={{ color: theme.primary }}>
          {theme.label.toUpperCase()}
        </p>
        <h1 className={styles.title} style={{ fontFamily: theme.fontDisplay, color: theme.ink }}>
          Crée ton invitation
        </h1>

        {supportsGuestList && (
          <section className={styles.section}>
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={guestList}
                onChange={(e) => setGuestList(e.target.checked)}
              />
              <span>
                Activer la liste d'invités &mdash; plusieurs personnes peuvent répondre via ce
                même lien, et tu verras leurs noms + créneaux choisis s'accumuler.
              </span>
            </label>
          </section>
        )}

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Destinataire</h2>
          {!guestList && (
            <label className={styles.field}>
              <span>Nom du/de la destinataire *</span>
              <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Ex: Chloé" />
            </label>
          )}
          <label className={styles.field}>
            <span>Ton nom (optionnel, affiché en signature)</span>
            <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Ex: Karl" />
          </label>
          <label className={styles.field}>
            <span>Ton email (optionnel &mdash; pour être notifié quand quelqu'un répond)</span>
            <input
              type="email"
              value={creatorEmail}
              onChange={(e) => setCreatorEmail(e.target.value)}
              placeholder="toi@exemple.com"
            />
          </label>
        </section>

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Message</h2>
          <label className={styles.field}>
            <span>Petit texte au-dessus de la question</span>
            <input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span>Question posée</span>
            <input value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span>Réponses si la personne clique sur « Non » (une par ligne, sinon celles par défaut sont utilisées)</span>
            <textarea
              rows={4}
              value={customNo}
              onChange={(e) => setCustomNo(e.target.value)}
              placeholder={theme.defaultNoMessages.join("\n")}
            />
          </label>
        </section>

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Lieu</h2>
          <label className={styles.field}>
            <span>Lieu (optionnel)</span>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex: Pathé Palace, 2 bd des Capucines, 75009 Paris"
            />
          </label>
        </section>

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Dates proposées</h2>
          <p className={styles.hint}>
            Propose une ou plusieurs dates/heures. La personne invitée choisira celle qui lui
            convient.
          </p>
          {slots.map((slot, i) => (
            <div key={slot.id} className={styles.slotRow}>
              <input
                type="date"
                value={slot.date}
                onChange={(e) => updateSlot(slot.id, "date", e.target.value)}
              />
              <input
                type="time"
                value={slot.time}
                onChange={(e) => updateSlot(slot.id, "time", e.target.value)}
              />
              <input
                className={styles.detailInput}
                placeholder="Détail (optionnel, ex: Dolby Atmos)"
                value={slot.detail}
                onChange={(e) => updateSlot(slot.id, "detail", e.target.value)}
              />
              {slots.length > 1 && (
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => removeSlot(slot.id)}
                  aria-label={`Supprimer la date ${i + 1}`}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={addSlot}>
            + Ajouter une date
          </button>
        </section>

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Mot de fin</h2>
          <label className={styles.field}>
            <span>Affiché sur l'écran de confirmation</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </section>

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="button"
          className={styles.generateBtn}
          style={{ background: theme.primary }}
          onClick={handleGenerate}
          disabled={submitting}
        >
          {submitting ? "Création…" : "Générer le lien de l'invitation"}
        </button>

        {result && (
          <>
            <div className={styles.linkBox}>
              <p className={styles.linkLabel}>Lien à partager avec le/la destinataire :</p>
              <div className={styles.linkRow}>
                <input readOnly value={result.recipientLink} onFocus={(e) => e.target.select()} />
                <button
                  type="button"
                  onClick={() => handleCopy("recipient", result.recipientLink)}
                  style={{ background: theme.primary }}
                >
                  {copied === "recipient" ? "Copié !" : "Copier"}
                </button>
              </div>
              <a href={result.recipientLink} target="_blank" rel="noreferrer" className={styles.previewLink}>
                Ouvrir l'aperçu →
              </a>
            </div>

            <div className={styles.manageBox}>
              <p className={styles.linkLabel}>
                🔒 Ton lien de suivi personnel &mdash; garde-le pour toi, il te montre qui a
                répondu et le créneau choisi :
              </p>
              <div className={styles.linkRow}>
                <input readOnly value={result.manageLink} onFocus={(e) => e.target.select()} />
                <button
                  type="button"
                  onClick={() => handleCopy("manage", result.manageLink)}
                  style={{ background: theme.ink }}
                >
                  {copied === "manage" ? "Copié !" : "Copier"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
