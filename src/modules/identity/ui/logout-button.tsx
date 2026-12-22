"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "./actions";

function Label() {
  const { pending } = useFormStatus();
  return <>{pending ? "Saindo..." : "Sair"}</>;
}

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className={
          className ??
          "rounded-lg border border-amber-300 bg-white/80 px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-100"
        }
      >
        <Label />
      </button>
    </form>
  );
}
