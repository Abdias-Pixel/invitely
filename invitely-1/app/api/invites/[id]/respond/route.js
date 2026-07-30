import { NextResponse } from "next/server";
import { storeGet, storePush } from "../../../../../lib/store";
import { maybeNotifyCreator } from "../../../../../lib/notify";

export async function POST(req, { params }) {
  const invite = await storeGet(`invite:${params.id}`);
  if (!invite) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const slot = invite.slots.find((s) => s.id === body.slotId) || null;
  if (!slot) {
    return NextResponse.json({ error: "invalid_slot" }, { status: 400 });
  }

  const response = {
    name: (invite.guestList ? body.name : invite.to) || "Invité(e)",
    slot,
    answer: "yes",
    respondedAt: Date.now(),
  };

  await storePush(`responses:${params.id}`, response);
  await maybeNotifyCreator(invite, response);

  return NextResponse.json({ ok: true });
}
