import { Suspense } from "react";
import InviteClient from "./InviteClient";

export const metadata = {
  title: "Tu as reçu une invitation — Invitely",
};

export default function InvitePage() {
  return (
    <Suspense fallback={null}>
      <InviteClient />
    </Suspense>
  );
}
