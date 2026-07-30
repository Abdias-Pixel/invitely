import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { storeSet } from "../../../lib/store";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!body || !body.theme || !Array.isArray(body.slots) || body.slots.length === 0) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  const id = randomUUID().replace(/-/g, "").slice(0, 12);
  const manageToken = randomUUID().replace(/-/g, "");

  const invite = {
    id,
    manageToken,
    createdAt: Date.now(),
    theme: body.theme,
    to: body.to || "",
    from: body.from || "",
    eyebrow: body.eyebrow || "",
    question: body.question || "",
    location: body.location || "",
    note: body.note || "",
    slots: body.slots,
    noMessages: Array.isArray(body.noMessages) ? body.noMessages : [],
    guestList: Boolean(body.guestList),
    creatorEmail: body.creatorEmail || "",
  };

  await storeSet(`invite:${id}`, invite);

  return NextResponse.json({ id, manageToken });
}
