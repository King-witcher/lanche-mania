import type { Metadata } from "next";
import { RegisterForm } from "@/modules/identity/client";
import { GAME_TITLE } from "@/shared/config/game";

export const metadata: Metadata = { title: `Criar conta · ${GAME_TITLE}` };

export default function RegisterPage() {
  return <RegisterForm />;
}
