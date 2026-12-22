import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/modules/identity";

// src/proxy.ts usually redirects "/" before this renders; this is the
// validated fallback (e.g. a stale cookie).
export default function Home() {
  return (
    <Suspense>
      <RedirectBySession />
    </Suspense>
  );
}

async function RedirectBySession(): Promise<never> {
  redirect((await getCurrentUser()) ? "/play" : "/login");
}
