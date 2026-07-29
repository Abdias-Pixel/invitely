"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Envelope from "../../components/Envelope";
import Seal from "../../components/Seal";
import { getTheme } from "../../lib/themes";
import { decodeInvite } from "../../lib/invite";
import { formatSlotShort, formatSlotFull } from "../../lib/format";
import styles from "./invite.module.css";

export default function InviteClient() {
  const params = useSearchParams();
  const token = params.get("d");
  const data = useMemo(() => (token ? decodeInvite(token) : null), [token]);
  const theme = getTheme(data?.theme);

  const [step, setStep] = useState("envelope"); // envelope | opening | question | slots | confirmed
  const [noIndex, setNoIndex] = useState(-1);
  const [chosenSlot, setChosenSlot] = useState(null);

  if (!data) {
    return (
      <main className={styles.errorPage}>
        <p>Ce lien d&rsquo;invitation semble invalide ou incomplet.</p>
      </main>
    );
  }

  const noMessages = data.noMessages?.length ? data.noMessages : theme.defaultNoMessages;

  function handleOpen() {
    setStep("opening");
    setTimeout(() => setStep("question"), 550);
  }

  function handleNo() {
    setNoIndex((i) => (i + 1) % noMessages.length);
  }

  function handleYes() {
    setStep("slots");
  }

  function handleConfirm() {
    if (chosenSlot) setStep("confirmed");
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
          {data.eyebrow && (
            <p className={styles.eyebrow} style={{ color: theme.primary }}>
              {data.to ? `${data.eyebrow}, ${data.to.toUpperCase()}` : data.eyebrow}
            </p>
          )}
          <h1 className={styles.question} style={{ color: theme.ink }}>
            {data.question}
          </h1>
          <div className={styles.actions}>
            <button
              className={styles.yesBtn}
              style={{ background: theme.primary }}
              onClick={handleYes}
            >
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

      {step === "slots" && (
        <div className={styles.card} style={{ fontFamily: theme.fontBody }}>
          <p className={styles.eyebrow} style={{ color: theme.primary }}>
            PARFAIT
          </p>
          <h1 className={styles.question} style={{ color: theme.ink, fontSize: "26px" }}>
            {data.location || "Choisis un créneau"}
          </h1>
          {data.location && <p className={styles.locationSub}>Choisis un créneau qui te va</p>}

          <div className={styles.slots}>
            {data.slots.map((slot) => {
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

          <button
            className={styles.confirmBtn}
            style={{
              background: chosenSlot ? theme.primary : theme.subtle,
              color: chosenSlot ? "#fff" : "#9a9284",
            }}
            disabled={!chosenSlot}
            onClick={handleConfirm}
          >
            Confirmer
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
          {data.location && <p className={styles.locationSub}>{data.location}</p>}
          {data.note && <p className={styles.finalNote}>{data.note}</p>}
          {data.from && <p className={styles.signature}>&mdash; {data.from}</p>}
        </div>
      )}
    </main>
  );
}
