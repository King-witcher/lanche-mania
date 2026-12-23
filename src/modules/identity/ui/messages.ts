import { DISPLAY_NAME_MAX_LENGTH } from "../domain/display-name";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../domain/password-policy";
import { USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "../domain/username";

/** pt-BR text for each identity DomainError code. */
export const identityMessages: Record<string, string> = {
  "identity.username_length": `O usuário precisa ter de ${USERNAME_MIN_LENGTH} a ${USERNAME_MAX_LENGTH} caracteres.`,
  "identity.username_characters": "Use só letras minúsculas sem acento, números e _ no usuário.",
  "identity.username_taken": "Esse usuário já existe. Escolha outro.",
  "identity.display_name_too_long": `O nome pode ter no máximo ${DISPLAY_NAME_MAX_LENGTH} caracteres.`,
  "identity.unknown_avatar": "Esse avatar não existe. Escolha outro.",
  "identity.user_not_found": "Não achamos a sua conta. Entre de novo.",
  "identity.password_too_short": `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
  "identity.password_too_long": `A senha pode ter no máximo ${PASSWORD_MAX_LENGTH} caracteres.`,
  "identity.password_mismatch": "As senhas não conferem.",
  "identity.invalid_invite": "Código de convite incorreto. Peça para quem cuida do jogo.",
  "identity.invalid_credentials": "Usuário ou senha incorretos.",
};

export function identityMessage(code: string): string {
  return identityMessages[code] ?? "Algo deu errado. Tente de novo.";
}
