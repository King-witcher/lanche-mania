"use client";

import { useActionState } from "react";
import { PASSWORD_MIN_LENGTH } from "../domain/password-policy";
import { USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "../domain/username";
import { registerAction } from "./actions";
import { AuthCard, Field, FormError, SubmitButton, SwitchLink } from "./form-parts";
import { initialAuthFormState } from "./form-state";

export function RegisterForm({ asksInvite }: { asksInvite: boolean }) {
  const [state, formAction, pending] = useActionState(registerAction, initialAuthFormState);

  return (
    <AuthCard title="Criar conta">
      <form action={formAction} className="flex flex-col gap-4">
        <Field
          label="Usuário"
          name="username"
          autoComplete="username"
          defaultValue={state.username}
          hint={`${USERNAME_MIN_LENGTH} a ${USERNAME_MAX_LENGTH} caracteres: letras, números e _`}
        />
        <Field
          label="Nome na lanchonete"
          name="displayName"
          autoComplete="nickname"
          defaultValue={state.displayName}
          required={false}
          hint="Opcional. Se ficar vazio, usamos o usuário."
        />
        <Field
          label="Senha"
          name="password"
          type="password"
          autoComplete="new-password"
          hint={`Pelo menos ${PASSWORD_MIN_LENGTH} caracteres`}
        />
        <Field
          label="Repita a senha"
          name="passwordConfirmation"
          type="password"
          autoComplete="new-password"
        />
        {asksInvite && (
          <Field
            label="Código de convite"
            name="inviteCode"
            autoComplete="off"
            defaultValue={state.inviteCode}
            hint="Peça para quem cuida do jogo."
          />
        )}
        <FormError message={state.error} />
        <SubmitButton pending={pending}>Abrir minha lanchonete</SubmitButton>
      </form>
      <SwitchLink question="Já tem conta?" href="/login" label="Entrar" />
    </AuthCard>
  );
}
