"use client";

import { useEffect, useState } from "react";
import Envelope from "../../../components/Envelope";
import Seal from "../../../components/Seal";
import { getTheme } from "../../../lib/themes";
import { formatSlotShort, formatSlotFull } from "../../../lib/format";
import styles from "./invite.module.css";

export default function InvitePage({ params }) {
  const { id } = params;
  const [invite, setInvite] = useState(null);
  const [loadState, setLoadState] = useState("loading"); // loading | ready | error

  const [step, setStep] = useState("envelope"); // envelope | opening | question | name | slots | confirmed | sending
  const [noIndex, setNoIndex] = useState(-1);
  const [guestName, setGuestName] = useState("");
  const [chosenSlot, setChosenSlot] = useState(null);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/invites/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled) {
          setInvite(data);
          setLoadState("ready");
        }
      })
      .catch(() => {
        if (!cancelled) setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loadState === "loading") {
    return <main className={styles.errorPage}>Ouverture de l&rsquo;invitation…</main>;
  }
  if (loadState === "error" || !invite) {
    return (
      <main className={styles.errorPage}>
        <p>Ce lien d&rsquo;invitation semble invalide ou a expiré.</p>
      </main>
    );
  }

  const theme = getTheme(invite.theme);
  const noMessages = invite.noMessages?.length ? invite.noMessages : theme.defaultNoMessages;

  function handleOpen() {
    setStep("opening");
    setTimeout(() => setStep("question"), 550);
  }

  function handleNo() {
    setNoIndex((i) => (i + 1) % noMessages.length);
  }

  function handleYes() {
    setStep(invite.guestList ? "name" : "slots");
  }

  function handleNameNext() {
    if (guestName.trim().length === 0) return;
    setStep("slots");
  }

  async function handleConfirm() {
    if (!chosenSlot) return;
    setStep("sending");
    setSendError("");
    try {
      const res = await fetch(`/api/invites/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: invite.guestList ? guestName.trim() : invite.to,
          slotId: chosenSlot.id,
        }),
      });
      if (!res.ok) throw new Error("failed");
      setStep("confirmed");
    } catch {
      setSendError("La réponse n'a pas pu être envoyée. Réessaie.");
      setStep("slots");
    }
  }

  return (
    <main
      className={styles.page}
      style={{
        background: theme.bg,
        "--primary": theme.primary,
        "--primary-dark": theme.primaryDark,
        "--accent": theme.accent,
        "--subtle": theme.subtle,
        "--paper": theme.paper,
        "--ink": theme.ink,
      }}
    >
      {(step === "envelope" || step === "opening") && (
        <div className={styles.center}>
          <Envelope theme={theme} opening={step === "opening"} onOpen={handleOpen} />
        </div>
      )}

      {step === "question" && (
        <div className={styles.card} style={{ fontFamily: theme.fontBody }}>
          {invite.eyebrow && (
            <p className={styles.eyebrow} style={{ color: theme.primary }}>
              {invite.to ? `${invite.eyebrow}, ${invite.to.toUpperCase()}` : invite.eyebrow}
            </p>
          )}
          <h1 className={styles.question} style={{ color: theme.ink }}>
            {invite.question}
          </h1>
          <div className={styles.actions}>
            <button className={styles.yesBtn} style={{ background: theme.primary }} onClick={handleYes}>
              {theme.defaultYesLabel}
            </button>
            <button className={styles.noBtn} onClick={handleNo}>
              {theme.defaultNoLabel}
            </button>
          </div>
          {noIndex >= 0 && (
            <p className={styles.noMessage} style={{ color: theme.primaryDark }}>
              {noMessages[noIndex]}
            </p>
          )}
        </div>
      )}

      {step === "name" && (
        <div className={styles.card} style={{ fontFamily: theme.fontBody }}>
          <p className={styles.eyebrow} style={{ color: theme.primary }}>
            SUPER !
          </p>
          <h1 className={styles.question} style={{ color: theme.ink, fontSize: "24px" }}>
            À quel nom on t&rsquo;inscrit ?
          </h1>
          <input
            className={styles.nameInput}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Ton prénom (et nom si tu veux)"
            autoFocus
          />
          <button
            className={styles.confirmBtn}
            style={{
              background: guestName.trim() ? theme.primary : theme.subtle,
              color: guestName.trim() ? "#fff" : "#9a9284",
              marginTop: 16,
            }}
            disabled={!guestName.trim()}
            onClick={handleNameNext}
          >
            Continuer
          </button>
        </div>
      )}

      {(step === "slots" || step === "sending") && (
        <div className={styles.card} style={{ fontFamily: theme.fontBody }}>
          <p className={styles.eyebrow} style={{ color: theme.primary }}>
            PARFAIT
          </p>
          <h1 className={styles.question} style={{ color: theme.ink, fontSize: "24px" }}>
            {invite.location || "Choisis un créneau"}
          </h1>
          {invite.location && <p className={styles.locationSub}>Choisis un créneau qui te va</p>}

          <div className={styles.slots}>
            {invite.slots.map((slot) => {
              const active = chosenSlot?.id === slot.id;
              return (
                <button
                  key={slot.id}
                  className={styles.slotChip}
                  style={
                    active
                      ? { background: theme.primary, color: "#fff", borderColor: theme.primary }
                      : { borderColor: theme.subtle, color: theme.ink }
                  }
                  onClick={() => setChosenSlot(slot)}
                >
                  <span>{formatSlotShort(slot)}</span>
                  {slot.detail && <span className={styles.slotDetail}>{slot.detail}</span>}
                </button>
              );
            })}
          </div>

          {sendError && <p className={styles.errorText}>{sendError}</p>}

          <button
            className={styles.confirmBtn}
            style={{
              background: chosenSlot ? theme.primary : theme.subtle,
              color: chosenSlot ? "#fff" : "#9a9284",
            }}
            disabled={!chosenSlot || step === "sending"}
            onClick={handleConfirm}
          >
            {step === "sending" ? "Envoi…" : "Confirmer"}
          </button>
        </div>
      )}

      {step === "confirmed" && (
        <div className={styles.card} style={{ fontFamily: theme.fontBody }}>
          <span className={styles.confirmSeal} style={{ background: theme.primary }}>
            <Seal type={theme.seal} size={18} color="#fff" />
          </span>
          <p className={styles.eyebrow} style={{ color: theme.primary }}>
            C&rsquo;EST NOTÉ
          </p>
          <h1 className={styles.confirmedTitle} style={{ color: theme.ink }}>
            {formatSlotFull(chosenSlot)}
          </h1>
          {invite.location && <p className={styles.locationSub}>{invite.location}</p>}
          {invite.note && <p className={styles.finalNote}>{invite.note}</p>}
          {invite.from && <p className={styles.signature}>&mdash; {invite.from}</p>}
        </div>
      )}
    </main>
  );
}
