# Cena (Pixi)

Desenha um `SceneSnapshot` e traduz gestos em eventos; nunca decide nada do jogo. O contrato com o React é `types.ts`, sem `pixi.js`. O resto carrega só no navegador.

## Atualizar

- `CafeScene.update` recebe o estado, e só quando ele muda. Se faltar imagem, o que está na tela fica até ela chegar: nada aparece pela metade.
- `CafeScene.setNow` é o relógio andando, e só mexe nos fogões. Algo novo que dependa da hora entra ali.
- Cada objeto novo em `sceneSnapshot` ou `sceneView` faz a cena olhar tudo de novo: `useSceneModel` devolve os mesmos até algo mudar.

## Imagens

- `scene-art.ts` diz quais **aquela** lanchonete precisa. Arte nova da sala entra lá, senão a peça sai como placeholder. Nunca o catálogo inteiro.
- Clientes e jogadores ficam de fora: cada `ActorSprite` carrega as do próprio personagem, que anda sem aparecer até elas chegarem.

## Medidas que a foto do link também usa

`iso`, `wall-line`, `furniture-stance`, `actor-art`, `trophy-rim`, `door/door-shape`, `actors/hall-layout` e as cores **não podem importar `pixi.js`**: rodam no servidor
(`ui/picture/`). Mudou onde algo é desenhado? Mude ali, e a cena e a foto seguem juntas.

## O que não é móvel

A porta (`DOOR_ID`), a caixa de correio (`MAILBOX_ID`), o personagem de quem joga (`ME_ID`) e a sujeira do chão (`messIdOf`) têm id próprio na cena. A sujeira da mesa é a
própria mesa. Porta, caixa e personagem só recebem clique quando a `SceneView` diz (`doorIsButton`, `mailboxIsButton`, `meIsButton`).

- A porta só é botão na visita, para voltar para casa. A lanchonete nunca fecha: sem comida ninguém chega, e ela mostra "Já volto" (`door/door-sign.ts`).
- O terreno da ampliação fica em `Backdrop.marks`, atrás das árvores e das pessoas.

## Gestos (`scene-input.ts`)

- **Passar o dedo** só começa em cima de um fogão a esvaziar (`SceneView.sweepable`); em qualquer outro lugar, arrastar move a câmera. Os fogões entre dois pontos do gesto também contam.
- **Fogão vazio** não tem bolha, só o contorno verde, e só com `SceneView.marksFreeStoves`: na visita quem cozinha é o dono.
- `lookOnly`: só a câmera responde. `offers`: onde o que está na mão serve; a cena só desenha.
- **Enquadramento** (`framing.ts`, puro) decide o zoom ao abrir, e a `Camera` só aplica. Só a roda e a pinça gravam o zoom lembrado, nunca um enquadramento automático.

## Pessoas (`actors/`)

- Os clientes encenam o que a sync reportou. Os únicos reais são os jogadores (`visitors.ts`): o dono e as visitas. `ScenePerson.isMe` é quem joga nesta tela.
- `onGuestSettled` é chamado uma vez por cliente, sempre: é o que solta o dinheiro dele no saldo.
- Quem veio pela nota alta (`characterKey`) segura o Diamante até pagar. Se a Aurora já está no salão, espera ela sair (`Arrivals.next`).
- O garçom que leva o prato é só da cena, para cliente ou visitante (`Diner`).
- Os corações e as `CHARMED_LINES` são só enfeite, sorteados no navegador.

## Conversas (`chat/`)

- Par novo só entre quem está perto (`earshot.ts`); de longe, só quem tem `loud` no catálogo.
- As falas de evento chegam por `HallMood.eventTalk`, pela hora do servidor.
- Fala de jogador não passa por `Chat`: tem balões próprios (`SpeechLayer.playerSays`), empilhados. Quando cada um some é regra pura, em `player-words.ts`;
  `word-stack.ts` anima: o balão é o mesmo do começo ao fim e desliza até o lugar, nunca é trocado por outro igual em outra posição.
