import { NextResponse } from "next/server";
import { storeGet, storeList } from "../../../../../lib/store";

export async function GET(req, { params }) {
  const key = req.nextUrl.searchParams.get("key");
  const invite = await storeGet(`invite:${params.id}`);

  if (!invite || !key || invite.manageToken !== key) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const responses = await storeList(`responses:${params.id}`);
  const { manageToken, creatorEmail, ...publicInvite } = invite;

  return NextResponse.json({ invite: publicInvite, responses });
}
