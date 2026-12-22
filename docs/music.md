# Música de fundo

O que a música do Lanche Mania tem em comum com o gênero (jazz leve de
cafeteria) e o que é só dela. Fonte da partitura:
[score.ts](../src/modules/play/ui/audio/score.ts).

## Resumo

| Aspecto | Lanche Mania | Comum no gênero ou próprio? |
|---|---|---|
| Estilo | Jazz leve de café, alegre, instrumental | Comum: é o clima do gênero |
| Tonalidade | Fá maior | Comum |
| Andamento | 108 BPM | Comum |
| Ritmo | Colcheias com swing (contratempo a 62% do tempo) | Comum |
| Forma | AABA, 32 compassos, cerca de 71 s por volta | Comum: forma padrão de standard de jazz |
| Harmonia | Turnaround I–VI7–ii–V; ponte em IV com iv emprestado | Comum: clichê do estilo |
| Melodia | Escrita para o jogo (ver abaixo) | **Própria** |
| Arranjo | Piano elétrico, vibrafone com eco, baixo, shaker, aro | Instrumentação comum, timbres próprios |
| Produção | Sintetizada no navegador em tempo real, sem arquivo de áudio | Própria |

Resumindo: estilo, harmonia e forma seguem o gênero de propósito, e a
identidade da música está na melodia.

## Harmonia

Um acorde por compasso, ou dois de dois tempos cada:

```
A   | Fmaj7 | D7     | Gm7 | C7 | Am7 D7 | Gm7 C7 | F6 Dm7 | Gm7 C7 |
A'  | Fmaj7 | D7     | Gm7 | C7 | Am7 D7 | Gm7 C7 | Fmaj7  | Cm7 F7 |
B   | Bbmaj7| Bbm6 Eb7 | Am7 | D7 | Gm7  | C7     | Am7 D7 | Gm7 C7 |
A   | (igual ao primeiro A, e volta ao início)
```

O "I–VI7–ii–V" é um dos clichês mais usados do jazz e da música popular
(está em milhares de músicas). O Cm7 F7 que leva ao Bb e o Bbm6 da ponte
também são recursos de manual.

## Melodia

Notas por compasso. Sublinhados (`_`) marcam notas longas; `·` é pausa.
Extensão: Sol4 a Lá5.

```
A1  Fmaj7    · C5 E5 G5_ F5 E5_          arpejo subindo no contratempo, desce em grau
A2  D7       F#5_ E5 D5 C5_ A4_          escala descendo
A3  Gm7      · Bb4 D5 F5_ E5 D5_         o motivo do A1, um tom abaixo
A4  C7       E5__ D5 C5 Bb4 G4_          descida até o grave
A5  Am7|D7   A4 C5 E5_ | F#5_ E5 D5
A6  Gm7|C7   Bb4 D5 F5 A5 | G5_ E5 C5    corrida até o agudo, pico da frase
A7  F6|Dm7   A4_ C5 D5__                 repouso
A8  Gm7|C7   · | G4 A4 Bb4_              anacruse de volta

A'7 Fmaj7    A4 C5 E5 F5____             nota longa de chegada
A'8 Cm7|F7   · | Eb5 D5 C5 A4            ponte para o Bb

B1  Bbmaj7   D5_ F5 A5___ G5             notas longas, mais cantável
B2  Bbm6|Eb7 F5_ Db5_ | C5_ Bb4_
B3  Am7      C5 E5 G5__ A5 G5_
B4  D7       F#5__ E5 F#5 A5__
B5  Gm7      G5__ F5 D5_ Bb4_
B6  C7       C5 D5 E5 G5__ A5_
B7  Am7|D7   G5_ E5_ | F#5_ D5_
B8  Gm7|C7   Bb4 D5 F5_ | E5__
```

### Marcas que identificam a melodia

1. A frase do A **começa depois de uma pausa no tempo 1**, com um arpejo
   subindo (Dó–Mi–Sol).
2. O compasso 3 repete esse motivo **um tom abaixo** (Sib–Ré–Fá).
3. O pico de cada A é uma **corrida de quatro notas** até o Lá5 no
   compasso 6.
4. A ponte troca as colcheias por **notas longas** e passa pelo Réb5 (do
   Bbm6), a única "nota triste" da música.

## Arranjo

- **Piano elétrico**: acordes sem a fundamental, no ritmo "Charleston"
  (tempo 1 e o contratempo do 2).
- **Baixo**: fundamental, quinta e uma nota cromática que leva ao próximo
  acorde.
- **Vibrafone**: a melodia, com tremolo leve e eco de colcheia pontuada.
- **Percussão**: shaker em todas as colcheias e um toque de aro nos tempos
  2 e 4.

## Como conferir se ficou parecida com outra música

Ouça as duas e compare:

1. **Melodia**: a primeira frase de uma cabe cantada por cima da outra? Os
   sobe-e-desce caem nos mesmos lugares?
2. **Ritmo da melodia**: as frases começam no mesmo ponto do compasso?
3. **Motivos**: há o mesmo motivo repetido do mesmo jeito?
4. **Andamento, acordes, forma e timbre**: são iguais ou próximos?

Se a resposta for "igual" nas perguntas 1 a 3, a melodia está parecida
demais e vale reescrever esses trechos em
[score.ts](../src/modules/play/ui/audio/score.ts). Respostas "iguais" na
pergunta 4 são normais para o mesmo gênero.
