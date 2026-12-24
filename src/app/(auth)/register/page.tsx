import type { Metadata } from "next";
import { RegisterForm } from "@/modules/identity/client";

export const metadata: Metadata = { title: "Criar conta" };

export default function RegisterPage() {
  // Static page: changing INVITE_CODE takes a new build to show or hide the field.
  return <RegisterForm asksInvite={Boolean(process.env.INVITE_CODE)} />;
}
