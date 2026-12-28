# Módulo `catalog`: o conteúdo do jogo

Receitas, móveis, preços, tempos, missões, personagens e falas, mais as fórmulas que vêm desses números. Não sabe de jogador nenhum e não guarda nada no banco.
Como criar ou ajustar conteúdo, arquivo por arquivo: skill [`catalog-content`](../../../.claude/skills/catalog-content/SKILL.md).

## Invariantes

- **`key` é persistida**: nunca renomeie, remova nem reaproveite. Vale para receita, peça, cor (o fim da chave da peça), missão, desafio, item da Despensa e personagem. O **nome** do garçom
  também é gravado (`findWaiter`), e o `goal` do desafio vai inteiro para o banco.
- **Só dados e contas puras**: sem banco, React ou relógio (a hora chega como `nowMs`). Importa só `@/shared/kernel`; todos os módulos importam o catálogo, no servidor e no navegador,
  sempre por `@/modules/catalog`. Por isso não há `client.ts`.
- `find*` devolve `undefined` para chave desconhecida: quem chama decide como falhar.
- **Para comparar com a loja, passe por `shopKeyOf`**: fogão evoluído e peça de outra cor têm chave própria. `FURNITURE` e `SURFACES` são o que está sempre à venda; `ALL_*` inclui cores,
  eventos, lembranças e troféus.
- **`RECIPES` é o que sempre se pode cozinhar**; `ALL_RECIPES` inclui os pratos de evento, que o `kitchen` só deixa ir ao fogo com o evento aberto.
- **Peça de evento que acabou fica no catálogo**: os jogadores a têm. Nunca entra em `FURNITURE` nem `SURFACES`, senão missões e desafios pediriam por ela. O mesmo vale para os pratos e `RECIPES`.
- **Nenhuma peça tem nota**: decorar não depende de preço nem de estilo (`cafe`, `decorWorth`).
- **O jogo não tem fim**: espalhe conteúdo também para depois do nível mais alto de hoje.
- Peça à espera da arte fica em `awaiting-art.ts`, e personagem, em `cast-awaiting-art.ts`: os testes falham se a arte chegar e ninguém a mudar de lista.
- O repositório é público: nada pessoal aqui.
- Mudou um número que o jogador sente: atualize o GDD e registre a decisão. Os `*.test.ts` conferem coerência: se falharem, corrija o conteúdo, não o teste.
