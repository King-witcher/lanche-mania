# Módulo `economy`: carteira e extrato

Dono dos saldos de **moedas** e **Diamantes** (premium) de cada jogador
e do **extrato** (ledger) de todas as alterações. Regras do jogo: GDD seção 3.

## Invariantes

- Saldo nunca fica negativo: o débito é um `update ... where saldo >= valor`
  condicional (mais o `check` da tabela). Sem linha atualizada → erro.
- Toda alteração de saldo grava uma linha em `economy.ledger_entries` **no
  mesmo comando SQL** (CTE `update ... returning` + `insert ... select`).
  `amount` é assinado (débito negativo) e `balance_after` é o saldo final.
- Valores são inteiros `>= 0` (`economy.invalid_amount`). Valor 0 é no-op:
  não grava extrato, só devolve o saldo atual.
- `reason` é a união `LedgerReason` (`domain/reasons.ts`); os valores são
  persistidos: adicione novos, nunca renomeie. `ref` é texto livre opcional
  (ex.: id do fogão/móvel) para depuração.
- **Devolução com aviso**: a migração que devolve moedas soma o valor em `wallets.unseen_refund`, além do saldo e do extrato
  (`price_refund`). É só o que falta contar ao jogador: a tela mostra uma vez, em qualquer navegador, e `acknowledgeRefund` zera.
- `openWallet` é idempotente: carteira existente não muda. Cria linhas
  `start` para os saldos iniciais não nulos.
- Colunas `bigint` chegam como string do postgres.js; o repositório converte
  para `number`.

## API pública

Server (`@/modules/economy`): `economy(db)` →
- `openWallet({ playerId, coins, premium, now }): Promise<void>`
- `credit({ playerId, currency, amount, reason, ref?, now }): Promise<{ balance }>`
- `creditAll({ playerId, credits: { currency, amount, reason, ref? }[], now }): Promise<void>`: vários créditos em um comando só, cada um com a sua linha no extrato, na ordem dada
- `debit({ playerId, currency, amount, reason, ref?, now }): Promise<{ balance }>`
- `getWalletView(playerId): Promise<WalletView>` (`{ coins, premium, unseenRefund }`)
- `acknowledgeRefund({ playerId, now }): Promise<void>`
- `getRecentLedger(playerId, limit = 50): Promise<LedgerEntryView[]>` (mais recente primeiro, `createdAt` em ms, limite 1..200)

`economyOver(deps)` é a mesma API sobre outro repositório: os testes do `play` a usam com a carteira na memória.

Client (`@/modules/economy/client`): tipos de view, `LedgerReason`,
`messages` (pt-BR por código de erro), `ledgerReasonLabels`, `formatCoins`.

## Erros (`DomainError`)

`economy.invalid_amount`, `economy.wallet_not_found`,
`economy.insufficient_funds` (details `{ currency, missing }`). Código novo →
adicione em `domain/errors.ts` e a mensagem em `ui/messages.ts`.

## O que este módulo NÃO faz (é do `play`)

- Não conhece preços nem regras de compra: o `play` lê o preço no catálogo
  (ou no retorno de outro módulo) e chama `debit`/`credit`.
- Não calcula reembolso (50% na venda) nem recompensa de nível/missão.
- Não abre transação: o `play` passa o `db` da transação para que o débito
  e a mudança no outro módulo façam rollback juntos.
