"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getTheme } from "../../../lib/themes";
import { encodeInvite } from "../../../lib/invite";
import styles from "./create.module.css";

function newSlot() {
  return { id: Math.random().toString(36).slice(2), date: "", time: "", detail: "" };
}

export default function CreatePage({ params }) {
  const theme = getTheme(params.theme);

  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [eyebrow, setEyebrow] = useState(theme.defaultEyebrow);
  const [question, setQuestion] = useState(theme.defaultQuestion);
  const [location, setLocation] = useState("");
  const [note, setNote] = useState(theme.defaultConfirmNote);
  const [slots, setSlots] = useState([newSlot()]);
  const [customNo, setCustomNo] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const canGenerate = useMemo(() => {
    return to.trim().length > 0 && slots.some((s) => s.date && s.time);
  }, [to, slots]);

  function updateSlot(id, field, value) {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  function addSlot() {
    setSlots((prev) => [...prev, newSlot()]);
  }

  function removeSlot(id) {
    setSlots((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  }

  function handleGenerate() {
    if (!canGenerate) {
      setError("Ajoute au moins le nom du/de la destinataire et une date complète.");
      return;
    }
    setError("");
    const validSlots = slots.filter((s) => s.date && s.time);
    const data = {
      v: 1,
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
    };
    const token = encodeInvite(data);
    const url = `${window.location.origin}/i?d=${token}`;
    setLink(url);
    setCopied(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className={styles.page} style={{ background: theme.bg }}>
      <div className={styles.inner}>
        <Link href="/" className={styles.back}>
          ← Changer d&rsquo;enveloppe
        </Link>

        <p className={styles.eyebrowLabel} style={{ color: theme.primary }}>
          {theme.label.toUpperCase()}
        </p>
        <h1 className={styles.title} style={{ fontFamily: theme.fontDisplay, color: theme.ink }}>
          Crée ton invitation
        </h1>

        <section className={styles.section}>
          <h2 style={{ fontFamily: theme.fontDisplay }}>Destinataire</h2>
          <label className={styles.field}>
            <span>Nom du/de la destinataire *</span>
            <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Ex: Chloé" />
          </label>
          <label className={styles.field}>
            <span>Ton nom (optionnel, affiché en signature)</span>
            <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Ex: Karl" />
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
            <span>Affiché sur l&rsquo;écran de confirmation</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </section>

        {error && <p className={styles.error}>{error}</p>}

        <button
          type="button"
          className={styles.generateBtn}
          style={{ background: theme.primary }}
          onClick={handleGenerate}
        >
          Générer le lien de l&rsquo;invitation
        </button>

        {link && (
          <div className={styles.linkBox}>
            <p className={styles.linkLabel}>Ton lien unique, prêt à partager :</p>
            <div className={styles.linkRow}>
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
              <button type="button" onClick={handleCopy} style={{ background: theme.primary }}>
                {copied ? "Copié !" : "Copier"}
              </button>
            </div>
            <a href={link} target="_blank" rel="noreferrer" className={styles.previewLink}>
              Ouvrir l&rsquo;aperçu →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
