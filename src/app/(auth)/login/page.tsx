import type { Metadata } from "next";
import { LoginForm } from "@/modules/identity/client";
import { GAME_TITLE } from "@/shared/config/game";

export const metadata: Metadata = { title: `Entrar · ${GAME_TITLE}` };

export default function LoginPage() {
  return <LoginForm />;
}
