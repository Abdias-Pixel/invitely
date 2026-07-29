// L'invitation entière est encodée dans le lien lui-même.
// Pas de compte, pas de base de données : le lien EST la donnée.

export function encodeInvite(data) {
  const json = JSON.stringify(data);
  const utf8Bytes = unescape(encodeURIComponent(json));
  const base64 = btoa(utf8Bytes);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeInvite(token) {
  try {
    let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const utf8Bytes = atob(base64);
    const json = decodeURIComponent(escape(utf8Bytes));
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

export function createEmptySlot() {
  return { id: crypto.randomUUID(), label: "", time: "" };
}

export function emptyInvite(themeId) {
  return {
    v: 1,
    theme: themeId,
    from: "",
    to: "",
    eyebrow: "",
    question: "",
    location: "",
    note: "",
    slots: [{ id: crypto.randomUUID(), label: "", time: "" }],
    noMessages: [],
  };
}
