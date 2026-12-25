---
name: balance-economy
description: Analisa e ajusta o balanceamento (ritmo de progressão, lucro por receita, gargalos de fogão/lugares/garçons) com um script descartável no scratchpad que importa o catálogo e as regras do salão. Use quando o jogo parecer rápido/lento demais, ao mexer em preços, tempos, XP, demanda ou garçons, ou antes de adicionar receitas de um novo nível.
---

# Balanceamento da economia

Fontes da verdade: fórmulas no [docs/GDD.md](../../../docs/GDD.md) (§3, §4, §6, §7);
números em `src/modules/catalog/content/` e em `src/modules/dining/domain/` (`rules.ts`, `popularity.ts`, `reputation.ts`).

## Passos

1. [ ] Defina a **pergunta** e o **padrão de jogo** (ex.: "check-in a cada 4 h,
       2 fogões, 4 lugares, 1 garçom": quanto tempo até o nível 10?).
2. [ ] Escreva o script no **scratchpad da sessão** (nunca no repo: o
       `tsconfig` inclui `**/*.ts`, então um `.ts` no repo entra no typecheck).
3. [ ] Rode da raiz do repo: `npx tsx <scratchpad>/balance.ts`. Importe as
       funções reais (catálogo, `dining/domain/rules.ts`, domínio do `kitchen`/
       `progression` se existirem); só reimplemente uma fórmula do GDD se ela
       ainda não existir no código, e diga isso no relatório.
4. [ ] Leia a tabela procurando:
   - receita que **estraga** no padrão de check-in (fresh curto demais);
   - `moedas/h` negativa (custo > o que o salão consegue vender);
   - receita dominante: compare em vários ritmos (15 min, 1 h, 4 h, 10 h),
     por moedas e por XP; cada nível deve ter pelo menos 3 vencedoras;
   - gargalo: `fogão` (falta prato) vs `salão` (faltam lugares/garçons);
   - degrau de progressão (nível que demora muito mais que o anterior).
5. [ ] Proponha mudanças **pequenas e explicadas** (tabela antes → depois) e
       rode de novo para mostrar o efeito.
6. [ ] Aplique com a skill `catalog-content` (ou na constante do módulo dono).
7. [ ] Registre com `record-decision` (o quê, por quê, número antes/depois).
       Fórmula mudou? Atualize o GDD.

## Script base

Ajuste `pattern` e os caminhos absolutos para o repo.

```ts
// <scratchpad>/balance.ts — rodar da raiz do repo: npx tsx <scratchpad>/balance.ts
import { RECIPES, xpToReachLevel, type Recipe } from "/Users/giuseppelanna/src/giuseppelanna/mania-de-cafe/src/modules/catalog/index.ts";
import { customersPerHour } from "/Users/giuseppelanna/src/giuseppelanna/mania-de-cafe/src/modules/dining/domain/rules.ts";

const H = 3_600_000;
const pattern = { checkInEveryH: 4, stoves: 2, hall: { seats: 4, reputation: 50, decorPoints: 20, comfortLevel: 0, waiters: 1, crowd: 1 } };

// Check-in a cada E h: o prato sai no 1º check-in após cookMs; estraga se esperar mais que freshMs.
function perHour(r: Recipe) {
  const E = pattern.checkInEveryH, cookH = r.cookMs / H;
  const cycleH = Math.max(1, Math.ceil(cookH / E)) * E;
  const spoils = cycleH - cookH > r.freshMs / H;
  const dishesH = spoils ? 0 : pattern.stoves / cycleH;
  const servingsH = dishesH * r.servings;
  const customersH = customersPerHour(pattern.hall);
  return {
    key: r.key, lvl: r.unlockLevel, estraga: spoils, "porções/h": +servingsH.toFixed(1),
    "clientes/h": +customersH.toFixed(1), gargalo: servingsH < customersH ? "fogão" : "salão",
    "moedas/h": Math.round(Math.min(servingsH, customersH) * r.pricePerServing - dishesH * r.cost),
    // XP comes from customers who eat (GDD §7), so the hall caps it too.
    "xp/h": +(Math.min(servingsH, customersH) * r.xpPerServing).toFixed(1),
  };
}

console.log("padrão:", JSON.stringify(pattern));
console.table(RECIPES.map(perHour));

let hours = 0;
const pace = [];
for (let lvl = 1; lvl < 15; lvl++) {
  const best = RECIPES.filter((r) => r.unlockLevel <= lvl).map(perHour)
    .sort((a, b) => b["xp/h"] - a["xp/h"])[0];
  const xp = xpToReachLevel(lvl + 1) - xpToReachLevel(lvl);
  hours += best["xp/h"] > 0 ? xp / best["xp/h"] : Infinity;
  pace.push({ "até nível": lvl + 1, receita: best.key, xp, horas: +hours.toFixed(1), dias: +(hours / 24).toFixed(1) });
}
console.table(pace);
```

Limitações do modelo (cite no relatório): supõe um prato só, com a nota da casa parada, e deixa de fora a gorjeta (`tipFactor`); ignora XP de missões, recompensas
de nível, compra de móveis e o fato de porções sobrando ficarem no balcão
(não estragam). Para essas, estenda o script em vez de estimar de cabeça.

## Entregável

Tabela atual, diagnóstico em 3–5 bullets, proposta com antes → depois, e o
trecho para `docs/decisions/economia.md`.
