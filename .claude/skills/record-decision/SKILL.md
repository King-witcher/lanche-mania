---
name: record-decision
description: Registra uma decisão de design, arquitetura ou balanceamento em docs/decisions/<tema>.md e no índice (data, decisão, motivo, alternativas) e atualiza GDD/architecture quando a decisão muda uma regra. Use quando o usuário escolher entre opções, quando uma regra de jogo ou convenção mudar, ou ao fim de um balanceamento.
---

# Registrar decisão

Fonte da verdade: [docs/decisions.md](../../../docs/decisions.md) (índice por tema e
histórico). Regras: [docs/GDD.md](../../../docs/GDD.md). Técnica:
[docs/architecture.md](../../../docs/architecture.md).

## Vale registrar?

- Sim: escolha entre alternativas, regra de jogo nova/alterada, convenção de
  código, mudança de fórmula ou número relevante de balanceamento, algo
  deixado **fora** de propósito.
- Não: detalhe de implementação reversível sem impacto no jogo.

## Passos

1. [ ] Data de hoje: `date +%Y-%m-%d`.
2. [ ] Escolha o arquivo do tema em `docs/decisions/` (a tabela "Temas" do índice
       diz o que vai em cada um; tema novo → arquivo novo e linha na tabela).
       A decisão entra **no topo** dele, logo abaixo do link para o índice:

   ```markdown
   ## AAAA-MM-DD — <assunto curto>

   | Tema | Decisão | Motivo / alternativa descartada |
   |---|---|---|
   | <área> | <o que foi decidido, com número antes → depois se houver> | <por quê>; <alternativa> descartada porque <...> |
   ```

3. [ ] Em `docs/decisions.md`, ponha a mesma decisão no topo da "Linha do tempo":
       data, título com link para a seção e tema.
4. [ ] Nunca reescreva decisão antiga: se mudou de ideia, crie nova linha
       dizendo "substitui a decisão de AAAA-MM-DD sobre <tema>".
5. [ ] Propague:
   - regra de jogo → `docs/GDD.md` (seção certa; números ficam no código);
   - camadas/fronteiras/convenção → `docs/architecture.md` e, se for regra
     inegociável, `CLAUDE.md`;
   - invariante de um módulo → `src/modules/<m>/CLAUDE.md`.
6. [ ] Texto em pt-BR, curto, sem duplicar o que já está no GDD (aponte a seção).
