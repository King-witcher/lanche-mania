"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "./actions";

function Label() {
  const { pending } = useFormStatus();
  return <span className="sr-only sm:not-sr-only">{pending ? "Saindo..." : "Sair"}</span>;
}

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className={className ?? "gm-btn"}
      >
        <span aria-hidden className="gm-icon gm-icon-logout size-7" />
        <Label />
      </button>
    </form>
  );
}
