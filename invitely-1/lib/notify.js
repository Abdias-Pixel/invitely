// Notification par email au createur, si RESEND_API_KEY est configure sur le
// projet Vercel ET que le createur a renseigne son email a la creation.
// Best-effort : une erreur ici ne doit jamais faire echouer la reponse de
// l'invite (l'important, c'est que la reponse soit bien enregistree).

export async function maybeNotifyCreator(invite, response) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !invite.creatorEmail) return;

  const answerLabel = response.answer === "yes" ? "a accepté" : "a répondu non à";
  const slotLabel = response.slot ? ` pour le ${response.slot.date} à ${response.slot.time}` : "";

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Invitely <onboarding@resend.dev>",
        to: invite.creatorEmail,
        subject: `${response.name} ${answerLabel} ton invitation`,
        text: `${response.name} ${answerLabel} ton invitation${slotLabel}.\n\nVoir le suivi complet sur le lien de gestion que tu as reçu à la création.`,
      }),
    });
  } catch (err) {
    console.error("Notification email échouée :", err);
  }
}
