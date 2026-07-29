function toDate(slot) {
  return new Date(`${slot.date}T${slot.time || "00:00"}`);
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatSlotShort(slot) {
  const d = toDate(slot);
  const label = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
  return `${capitalize(label)} · ${slot.time}`;
}

export function formatSlotFull(slot) {
  const d = toDate(slot);
  const label = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
  return `${capitalize(label)} à ${slot.time}`;
}
