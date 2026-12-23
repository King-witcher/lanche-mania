"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "./actions";

function Label() {
  const { pending } = useFormStatus();
  return <span>{pending ? "Saindo..." : "Sair do jogo"}</span>;
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="gm-btn">
        <span aria-hidden className="gm-icon gm-icon-logout size-6" />
        <Label />
      </button>
    </form>
  );
}
