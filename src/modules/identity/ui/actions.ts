"use server";

import { redirect } from "next/navigation";
import { sql, withTransaction } from "@/shared/db";
import { DomainError, isDomainError, systemNow } from "@/shared/kernel";
import { identity } from "../composition";
import { ensureInvited } from "../domain/invite-code";
import type { AuthFormState } from "./form-state";
import { identityMessage } from "./messages";
import { clearSessionCookie, readSessionToken, writeSessionCookie } from "./session-cookie";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function registerAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const username = field(formData, "username");
  const displayName = field(formData, "displayName");
  const inviteCode = field(formData, "inviteCode");
  const password = field(formData, "password");
  const now = systemNow();

  try {
    ensureInvited(inviteCode, process.env.INVITE_CODE);
    if (password !== field(formData, "passwordConfirmation")) {
      throw new DomainError("identity.password_mismatch");
    }
    const { session } = await withTransaction((tx) =>
      identity(tx).registerWithPassword({ username, displayName, password, now }),
    );
    await writeSessionCookie(session.token, session.expiresAt, now);
  } catch (error) {
    if (isDomainError(error)) {
      return { error: identityMessage(error.code), username, displayName, inviteCode };
    }
    throw error;
  }
  redirect("/play");
}

export async function loginAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const username = field(formData, "username");
  const now = systemNow();

  try {
    const { session } = await identity(sql).loginWithPassword({
      username,
      password: field(formData, "password"),
      now,
    });
    await writeSessionCookie(session.token, session.expiresAt, now);
  } catch (error) {
    if (isDomainError(error)) return { error: identityMessage(error.code), username };
    throw error;
  }
  redirect("/play");
}

export async function logoutAction(): Promise<void> {
  const token = await readSessionToken();
  if (token) await identity(sql).logout({ token });
  await clearSessionCookie();
  redirect("/login");
}
