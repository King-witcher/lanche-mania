---
name: record-decision
description: Registra uma decisão de design, arquitetura ou balanceamento em docs/decisions.md (data, decisão, motivo, alternativas) e atualiza GDD/architecture quando a decisão muda uma regra. Use quando o usuário escolher entre opções, quando uma regra de jogo ou convenção mudar, ou ao fim de um balanceamento.
---

# Registrar decisão

Fonte da verdade: [docs/decisions.md](../../../docs/decisions.md) (formato e
histórico). Regras: [docs/GDD.md](../../../docs/GDD.md). Técnica:
[docs/architecture.md](../../../docs/architecture.md).

## Vale registrar?

- Sim: escolha entre alternativas, regra de jogo nova/alterada, convenção de
  código, mudança de fórmula ou número relevante de balanceamento, algo
  deixado **fora** de propósito.
- Não: detalhe de implementação reversível sem impacto no jogo.

## Passos

1. [ ] Data de hoje: `date +%Y-%m-%d`.
2. [ ] Em `docs/decisions.md`, **mais recente no topo** (logo abaixo do
       parágrafo "Formato"). Se já existe a seção do dia, adicione linha na
       tabela dela; senão crie:

   ```markdown
   ## AAAA-MM-DD — <assunto curto>

   | Tema | Decisão | Motivo / alternativa descartada |
   |---|---|---|
   | <área> | <o que foi decidido, com número antes → depois se houver> | <por quê>; <alternativa> descartada porque <...> |
   ```

3. [ ] Nunca reescreva decisão antiga: se mudou de ideia, crie nova linha
       dizendo "substitui a decisão de AAAA-MM-DD sobre <tema>".
4. [ ] Propague:
   - regra de jogo → `docs/GDD.md` (seção certa; números ficam no código);
   - camadas/fronteiras/convenção → `docs/architecture.md` e, se for regra
     inegociável, `CLAUDE.md`;
   - invariante de um módulo → `src/modules/<m>/CLAUDE.md`.
5. [ ] Texto em pt-BR, curto, sem duplicar o que já está no GDD (aponte a seção).
