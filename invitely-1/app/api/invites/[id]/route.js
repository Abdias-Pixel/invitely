import { NextResponse } from "next/server";
import { storeGet } from "../../../../lib/store";

export async function GET(_req, { params }) {
  const invite = await storeGet(`invite:${params.id}`);
  if (!invite) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const { manageToken, creatorEmail, ...publicInvite } = invite;
  return NextResponse.json(publicInvite);
}
