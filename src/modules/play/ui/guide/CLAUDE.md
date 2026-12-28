# Guia da missão e tutorial (GDD §7)

Tudo aqui é puro, menos `use-guide.ts` e os componentes. `useGuide` devolve o mesmo objeto até mudar o que fazer; a contagem dos segundos é só da frase (`StepText`).

- O guia aparece durante as lições e, depois delas, só nas missões com `guided`. `currentGuide` segue **uma** missão, a primeira em andamento cujo passo tem alvo. Se todas esperam,
  `restock` sugere repor o balcão.
- Prato pronto sem balcão livre passa na frente de tudo (`freeCounterStep` manda comprar mais um): ele prende o fogão de que as lições precisam.
- `nextStep(mission, snapshot, nowMs)` devolve uma frase e um alvo (fogão, seção da loja, painel, cadeira); sem alvo, é esperar. **Tipo de meta novo no catálogo → caso novo em `nextStep`.**
- O destaque de receita e de seção da loja vale para qualquer missão em andamento, a do foco primeiro.
- O balão e o botão pulsando só aparecem até `LAST_POINTING_MISSION`, no modo jogar e sem nada aberto. Depois, só o cartão guia, e a Despensa ainda pulsa. O balão nunca recebe cliques.
- **Tutorial** (`tutorial.ts`): a etapa sai do nível e das missões, sem estado próprio, e ninguém pula. O primeiro cliente conta por `customersSeen`, que desconta quem a cena ainda vai encenar.
- Só a tela esconde: o servidor aceita tudo o que o nível permite. Botão novo na barra → decida em `PANELS` se o iniciante o vê. Decorar não é painel: quem decide é `canDecorate`.
