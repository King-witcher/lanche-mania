"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "./actions";

function Label() {
  const { pending } = useFormStatus();
  return <span>{pending ? "Saindo..." : "Sair da conta"}</span>;
}

/** `className`: how it looks where it stands. */
export function LogoutButton({ className }: { className: string }) {
  return (
    <form action={logoutAction}>
      <button type="submit" className={className}>
        <span aria-hidden className="gm-icon gm-icon-logout size-7 shrink-0" />
        <Label />
      </button>
    </form>
  );
}
