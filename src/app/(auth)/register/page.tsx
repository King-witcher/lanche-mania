import type { Metadata } from "next";
import { RegisterForm } from "@/modules/identity/client";
import { GAME_TITLE } from "@/shared/config/game";

export const metadata: Metadata = { title: `Criar conta · ${GAME_TITLE}` };

export default function RegisterPage() {
  // Static page: changing INVITE_CODE takes a new build to show or hide the field.
  return <RegisterForm asksInvite={Boolean(process.env.INVITE_CODE)} />;
}
