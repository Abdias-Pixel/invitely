import { Suspense } from "react";
import ManageClient from "./ManageClient";

export const metadata = {
  title: "Suivi de ton invitation — Invitely",
};

export default function ManagePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ManageClient id={params.id} />
    </Suspense>
  );
}
