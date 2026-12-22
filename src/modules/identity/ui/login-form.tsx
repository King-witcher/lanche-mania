"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";
import { AuthCard, Field, FormError, SubmitButton, SwitchLink } from "./form-parts";
import { initialAuthFormState } from "./form-state";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialAuthFormState);

  return (
    <AuthCard title="Entrar">
      <form action={formAction} className="flex flex-col gap-4">
        <Field label="Usuário" name="username" autoComplete="username" defaultValue={state.username} />
        <Field label="Senha" name="password" type="password" autoComplete="current-password" />
        <FormError message={state.error} />
        <SubmitButton pending={pending}>Entrar na lanchonete</SubmitButton>
      </form>
      <SwitchLink question="Ainda não tem conta?" href="/register" label="Criar conta" />
    </AuthCard>
  );
}
