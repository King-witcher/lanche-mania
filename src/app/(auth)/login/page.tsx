import type { Metadata } from "next";
import { LoginForm } from "@/modules/identity/client";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return <LoginForm />;
}
