# Tela da visita (GDD §12)

O servidor: [application/neighbors](../../application/neighbors/CLAUDE.md). `visit-click.ts` (puro) diz o que cada clique faz, e o tooltip usa o mesmo.

- **Andar antes de agir**: a tela pede um destino (`walkTo`), espera a resposta e a chegada, e só então pede ou ajuda. Quem garante a regra é o servidor.
- **Só olhar não grava a sync do dono**, então os `lastSync` se repetem: `visitSceneSnapshot` encena só o que cresceu em `customersServedTotal`. Os clientes não mostram pagamento, porque o
  dinheiro é do dono, e o `lastSync` dele nunca vira aviso.
- **Comendo** (`useMeal`): quem segura o visitante à mesa até terminar é a tela, porque só a cena sabe quanto o garçom demora. A venda já foi feita.
- **O dono parado** entra pelo `alsoThere` do `useStroll`. Quando o de verdade chega, a cena segue com o mesmo `id`; quando ele para de jogar, fica onde estava.
- **Vizinho do jogo** (`host.isResident`): esconda o que depende do dono (ajuda, avaliação, carta, presente, favorito). `residentPresence` faz o papel do servidor para andar e falar, com o
  mesmo `useStroll`, e é por `ResidentPresence.serve` que o prato pedido chega à cena.
- Clique repetido em ajudar, limpar ou avaliar leva `stillApplies`: o segundo não faz nada.
