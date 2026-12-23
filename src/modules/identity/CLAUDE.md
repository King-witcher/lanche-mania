# identity

Contas, login com senha e sessões. Implementação própria (sem biblioteca de
auth), já com portas para Discord/Google/OIDC.

## Invariantes

- **Nunca guardar segredo cru**: senha só como hash `scrypt$N$r$p$salt$hash`
  (`ScryptPasswordHasher`); token de sessão (32 bytes base64url) vive só no
  cookie `lm_session`, e o banco guarda `sha256(token)` em `identity.sessions.id`.
- **Erro de login genérico**: toda falha é `identity.invalid_credentials` e
  custa uma verificação de hash (usuário inexistente verifica contra um hash
  falso), para não revelar quais usuários existem.
- **Bot** (`is_bot`): conta criada por `ensureBotUser`, sem senha, então ninguém entra nela. Se uma
  pessoa já tem o nome, dá `identity.username_taken`: o bot nunca joga a conta de alguém.
- Usuário: 3–20 chars `a-z 0-9 _`, sempre normalizado para minúsculas.
  Senha: mínimo 6 (jogo caseiro). Sessão: 30 dias, renovada para +30 quando
  restam menos de 15.
- **Perfil** (`updateProfile`): `displayName` e `avatarKey` mudam quando o jogador quiser; `username` nunca. O avatar é a
  chave de um personagem que não é garçom (`CUSTOMERS`). `avatar_key` nulo = nunca escolheu: `avatarOf` tira um do id, sempre o mesmo.
- **Convite**: com `INVITE_CODE` definido, criar conta exige o código (`ensureInvited`, na action).
  Sem ele, o cadastro é aberto. O campo do formulário é decidido no build.
- O banco é a verdade da sessão. `src/proxy.ts` só olha se o cookie existe
  (e renova o `maxAge` do cookie); quem valida é `getCurrentUser`/`requireUser`.
  O nome do cookie e a duração estão duplicados em `src/proxy.ts`: mude os dois.
- Cookie: `httpOnly`, `sameSite=lax`, `path=/`, `secure` só com `COOKIE_SECURE=true`
  (deixe `false` para jogar por http na rede local).

## API pública

- `@/modules/identity` (server): `identity(db)` → `{ registerWithPassword,
  loginWithPassword, logout, resolveSession, findUserByUsername, findUserById, listUsers, listUsersByIds, updateProfile, ensureBotUser }`; `getCurrentUser()`,
  `requireUser()`; tipos `CurrentUser`, `OAuthProvider`, `ExternalProfile`.
- `@/modules/identity/client`: `LoginForm`, `RegisterForm`, `LogoutButton`,
  `identityMessage(code)`, tipos.
- `getCurrentUser`/`requireUser` leem `cookies()`: com `cacheComponents`,
  chame-os em um componente dentro de `<Suspense>` (ou numa rota com
  `loading.tsx`). Em server actions, chame `requireUser()` no começo.

## Como adicionar um provedor OAuth (Discord, Google, OIDC)

1. `infrastructure/<provider>-oauth-provider.ts` implementa `OAuthProvider`
   (`id`, `authorizationUrl(state)`, `exchangeCode(code)`), com credenciais
   em variáveis de ambiente (documente em `.env.example`).
2. `infrastructure/sql-external-account-repository.ts` implementa
   `ExternalAccountRepository` sobre `identity.external_accounts` (já existe).
3. `application/login-with-external-account.ts`: acha o usuário por
   `(provider, providerAccountId)`; se não houver, cria usuário (username do
   perfil, tornado único e normalizado) e vincula; termina com `startSession`.
4. Rotas `src/app/(auth)/oauth/[provider]/route.ts` (gera `state`, guarda em
   cookie curto, redireciona) e `.../callback/route.ts` (confere `state`,
   chama o caso de uso, grava `lm_session` com `writeSessionCookie`).
5. Botão "Entrar com X" no `LoginForm`; mensagens novas em `ui/messages.ts`.

## Rede local

`next.config.ts` libera `allowedDevOrigins` para as faixas privadas
(`192.168.*.*`, `10.*.*.*`, `172.16–31.*.*`, `*.local`). Se acessar por outro
nome/IP, acrescente o hostname lá (sem porta, sem `http://`).
