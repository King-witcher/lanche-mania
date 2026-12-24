import type { Dialogue } from "../types";

/**
 * Small talk between the characters of `characters.ts`. Balloons are small:
 * up to 80 letters a turn and four turns. Lines for anybody ("customer",
 * "waiter") must suit every character, so they avoid gendered words.
 */
const GENERAL: readonly Dialogue[] = [
  { key: "tudo_certo", between: ["waiter", "customer"], turns: ["Tudo certo por aí, {outro}?", "Tudo ótimo, valeu!"] },
  { key: "de_sempre", between: ["waiter", "customer"], turns: ["O de sempre, {outro}?", "Você já me conhece!"] },
  { key: "que_bom_ver", between: ["waiter", "customer"], turns: ["Que bom te ver, {outro}!", "Já estava com saudade daqui."] },
  { key: "casa_cheia", between: ["customer", "waiter"], turns: ["Muito movimento hoje, {outro}?", "Do jeito que eu gosto!"] },
  { key: "elogio_equipe", between: ["customer", "waiter"], turns: ["O atendimento aqui é nota dez.", "Assim eu fico sem jeito, {outro}!"] },
  { key: "sapato", between: ["waiter", "waiter"], turns: ["Quantos passos você já deu hoje?", "Parei de contar nos dez mil."] },
  { key: "troca_mesa", between: ["waiter", "waiter"], turns: ["Troca de mesa comigo, {outro}?", "Só se você lavar as bandejas."] },
  { key: "calmaria", between: ["waiter", "waiter"], turns: ["Que calmaria...", "Não fala isso que enche!"] },
  { key: "oi_vizinho", between: ["customer", "customer"], turns: ["Oi, {outro}! Você por aqui?", "Onde mais eu estaria a esta hora?"] },
  { key: "o_que_pediu", between: ["customer", "customer"], turns: ["O que você pediu, {outro}?", "O melhor da casa.", "Mas é tudo bom!", "Pois então."] },
  { key: "tempo", between: ["customer", "customer"], turns: ["Será que esfria hoje?", "Com comida quentinha, tanto faz."] },
  { key: "mesa_boa", between: ["customer", "customer"], turns: ["Essa mesa é a melhor da casa.", "Ei, não espalha!"] },
  { key: "cheirinho", between: ["customer", "customer"], turns: ["Está sentindo esse cheirinho?", "Meu estômago sentiu primeiro."] },
];

/** Between two people waiting for a ride outside the door. */
const CURB: readonly Dialogue[] = (
  [
    { key: "carona_minuto", between: ["customer", "customer"], turns: ["O meu carro chega em um minuto.", "O meu também. Faz dez minutos."] },
    { key: "carona_lado", between: ["customer", "customer"], turns: ["Vai para que lado, {outro}?", "Para casa. E devagar, que comi demais."] },
    { key: "carona_dividir", between: ["customer", "customer"], turns: ["Vamos dividir o carro, {outro}?", "Só se você for no banco do meio."] },
    { key: "carona_sobremesa", between: ["customer", "customer"], turns: ["Será que dá tempo de voltar e pedir mais um?", "Se você entrar, eu entro."] },
  ] satisfies Dialogue[]
).map((dialogue) => ({ ...dialogue, at: "curb" }));

const FEUDS: readonly Dialogue[] = [
  {
    key: "domino_revanche",
    between: ["osvaldo", "waldir"],
    tone: "feud",
    turns: ["Waldir, ontem você escondeu uma peça!", "Escondi nada! Ela caiu no meu bolso.", "Revanche. Domingo. Na praça.", "Leve um lenço para chorar!"],
  },
  {
    key: "domino_bicicleta",
    between: ["waldir", "osvaldo"],
    tone: "feud",
    turns: ["Osvaldo, essa bicicleta ainda anda?", "Anda mais que o seu raciocínio no dominó!"],
  },
  {
    key: "domino_placar",
    between: ["waldir", "osvaldo"],
    tone: "feud",
    turns: ["Está 212 a 209 para mim.", "210! Aquela da chuva valeu!", "Valeu nada. Molhou as peças."],
  },
  {
    key: "bolo_segredo",
    between: ["cida", "lourdes"],
    tone: "feud",
    turns: ["Meu bolo de cenoura leva três ovos.", "Quatro, Cida. Quatro. Coitado do bolo."],
  },
  {
    key: "bolo_caderno",
    between: ["lourdes", "cida"],
    tone: "feud",
    turns: ["Alguém andou espiando o meu caderno.", "Eu? Só vi a capa. E a página doze.", "A do pudim?!", "Faltava baunilha, viu?"],
  },
  {
    key: "mesa_janela",
    between: ["patricia", "caique"],
    tone: "feud",
    turns: ["Essa mesa era a minha, Caíque.", "Cheguei correndo. Literalmente.", "Eu tinha reservado na agenda!", "A mesa não leu a sua agenda."],
  },
  {
    key: "ligacao_alta",
    between: ["caique", "patricia"],
    tone: "feud",
    turns: ["Patrícia, a rua inteira ouviu sua reunião.", "Ótimo. Então nem preciso mandar a ata."],
  },
  {
    key: "bandejas",
    between: ["juninho", "tiao"],
    tone: "feud",
    turns: ["Hoje eu levo quatro bandejas, Tião!", "Primeiro leva uma sem correr, menino."],
  },
  {
    key: "bandejas_copo",
    between: ["tiao", "juninho"],
    tone: "feud",
    turns: ["Trinta anos e nenhum copo quebrado.", "E aquele de terça?", "Aquele... se jogou."],
  },
  {
    key: "radio",
    between: ["marlene", "ze_carlos"],
    tone: "feud",
    turns: ["Quem tirou o meu bolero do rádio?", "O rock se ligou sozinho, Marlene.", "Sozinho vai ficar você, com a louça."],
  },
  {
    key: "foto_ou_historia",
    between: ["samir", "kenji"],
    tone: "feud",
    turns: ["Kenji, meu lanche esfriou esperando a sua foto.", "E a luz foi embora durante a sua história.", "Era a versão curta!", "Exatamente."],
  },
  {
    key: "chuva_pedal",
    between: ["aurora", "osvaldo"],
    tone: "feud",
    turns: ["Leva a minha capa, Seu Osvaldo. Vai chover!", "Você disse isso ontem. E anteontem!", "Um dia eu acerto, e você vai estar seco."],
  },
  {
    key: "fas_volume",
    between: ["bianca", "leticia"],
    tone: "feud",
    turns: ["Hoje a playlist é só One Direction.", "Metade. A outra metade é Taylor Swift.", "Você disse isso ontem e deu 90%!", "Foi uma metade generosa."],
  },
  {
    key: "ceu_ou_chuva",
    between: ["farid", "aurora"],
    tone: "feud",
    turns: ["Céu limpo hoje, Aurora. Dá para ver Júpiter.", "Oba! Levo a cadeira de praia. E a galocha.", "Não tem uma nuvem!", "Ainda."],
  },
  {
    key: "atalho_ou_pressa",
    between: ["zuleide", "juninho"],
    tone: "feud",
    turns: ["Menino, na curva a gente reduz.", "Mas é só uma mesa, Dona Zuleide!", "Foi o que disse o vaso de flores."],
  },
  {
    key: "cabelo_ou_bigode",
    between: ["tiao", "wesley"],
    tone: "feud",
    turns: ["Esse cabelo descoloriu ou desbotou?", "É estilo, Tião. Igual ao do Neymar.", "O meu bigode nunca precisou de craque."],
  },
  {
    key: "pano_de_prato",
    between: ["cida", "ivo"],
    tone: "feud",
    turns: ["Ivo, cadê o pano de prato?", "Virou uma pomba.", "Então a pomba que enxugue a louça."],
  },
  { key: "couve_pirraca", between: ["amarela", "dalva"], tone: "feud", turns: ["A sua couve cresce mais que a minha só de pirraça.", "É adubo, Amarela. Levo um saco para você?", "Não quero favor.", "Deixo no seu portão."] },
  { key: "cara_dalva", between: ["amarela", "dalva"], tone: "feud", turns: ["Dalva, eu não vou com a sua cara.", "Eu vou com a sua. Já bebeu água hoje?", "...Não.", "Então bebe."] },
  { key: "bigode_falso", between: ["tiao", "celia"], tone: "feud", turns: ["Esse bigode é falso.", "Como ousa? Cultivo há anos!", "Está de cabeça para baixo.", "É a moda em Paris."] },
  { key: "lobisomem", between: ["helena", "gustavo"], tone: "feud", turns: ["Gustavo, que uivos foram aqueles às dez?", "Era um lobisomem, Helena. É o meu trabalho.", "Lobisomem, só até as nove. Está no regimento."] },
  { key: "banda_lustre", between: ["helena", "alex"], tone: "feud", turns: ["A sua banda ensaiou depois das dez.", "Era uma balada, Helena.", "O lustre do 402 discorda."] },
  { key: "comunicado_48", between: ["helena", "alex"], tone: "feud", turns: ["Saiu o comunicado número 48.", "Sobre a banda?", "Sobre quem riu do 47."] },
];

const FRIENDS: readonly Dialogue[] = [
  { key: "neto_repete", between: ["dudu", "lourdes"], turns: ["Vó, posso pedir mais um?", "Pode. Mas não conte para a sua mãe."] },
  { key: "neto_segredo", between: ["dudu", "lourdes"], turns: ["Vó, qual é o segredo do seu bolo?", "É segredo, Dudu.", "E qual é o segredo do segredo?"] },
  { key: "poema_guardanapo", between: ["teo", "nina"], turns: ["Escrevi uma coisa num guardanapo...", "É um poema?", "É... era para você. Digo, sobre porcas e parafusos.", "Adorei!"] },
  { key: "abajur", between: ["nina", "teo"], turns: ["Consertei o seu abajur!", "Agora posso dormir de luz acesa.", "Téo, abajur é para ler."] },
  { key: "retrato", between: ["bia", "minji"], turns: ["Você está me desenhando?", "Talvez...", "Me põe de detetive!"] },
  { key: "final_livro", between: ["minji", "bia"], turns: ["Terminei aquele livro que você está lendo.", "Não diga nada. Só pisque.", "Pisquei.", "Eu SABIA que era o jardineiro!"] },
  { key: "banco_palco", between: ["alex", "rubens"], turns: ["O banquinho que você fez arrasou no show.", "Hum. Ouvi do lado de fora. Bom som.", "Você foi?!", "Hum. Passei. Três vezes."] },
  { key: "nome_banda", between: ["alex", "caique"], turns: ["Preciso de um nome novo para a banda.", "Os Quarenta e Dois Quilômetros!", "É longo.", "Você não sabe o quanto."] },
  { key: "galocha", between: ["aurora", "oksana"], turns: ["Oksana, hoje chove. Suas flores vão amar!", "Que chuva? Está um sol lindo!", "Eu sei. Estou de galocha e torcendo."] },
  { key: "aurora_cida", between: ["cida", "aurora"], turns: ["Aurora, deixa esse prato aí, menina!", "Já lavei louça em três continentes, Cida.", "Aqui você é visita!", "Aqui eu sou de casa."] },
  { key: "aurora_waldir", between: ["waldir", "aurora"], turns: ["Senta aqui, Aurora. A melhor cadeira é sua.", "Só se você me ensinar dominó.", "Por você eu até perco uma.", "Nem pense! Quero ganhar de verdade."] },
  { key: "aurora_dudu", between: ["dudu", "aurora"], turns: ["Qual é o lugar mais longe que você já foi?", "Uma ilha com mais cabras do que gente.", "E tinha brigadeiro?", "Não. Por isso eu voltei."] },
  { key: "vaso_lourdes", between: ["oksana", "lourdes"], turns: ["Dona Lourdes, e a violeta Judite?", "Deu flor! Converso com ela todo dia.", "Ela me contou."] },
  { key: "chas_horta", between: ["oksana", "dalva"], turns: ["Dalva, como vai a horta?", "O manjericão está mais alto que eu!", "Troco girassóis por umas mudas?", "Fechado!"] },
  { key: "professora", between: ["dudu", "teresa"], turns: ["Dona Teresa, quanto é 9 vezes 7?", "Você sabe essa, Dudu.", "63! Ganhei um brigadeiro?"] },
  { key: "foto_bicicleta", between: ["kenji", "osvaldo"], turns: ["Posso fotografar a sua bicicleta?", "A Filomena só sai do lado esquerdo.", "Entendo. Eu também."] },
  { key: "historia_curta", between: ["samir", "patricia"], turns: ["Tenho uma história rápida para você.", "Rápida quanto?", "Três gerações.", "Tenho cinco minutos."] },
  { key: "livro_encomenda", between: ["samir", "bia"], turns: ["Chegou o seu livro de mistério.", "Quem escreveu?", "Aí é que está: ninguém sabe."] },
  { key: "coral_banda", between: ["teresa", "alex"], turns: ["O coral precisa de um baixo, Alex.", "Baixo de voz ou de corda?", "Do que chegar no horário."] },
  { key: "pressao", between: ["dalva", "waldir"], turns: ["Mediu a pressão esta semana, Seu Waldir?", "Só sobe quando o Osvaldo ganha.", "Então está sempre boa?", "Exatamente!"] },
  { key: "joana_pedido", between: ["joana", "patricia"], turns: ["Já separei o seu, Patrícia. Quatro minutos.", "Joana, você salvou a minha tarde."] },
  { key: "cida_dudu", between: ["cida", "dudu"], turns: ["Comeu tudo, Dudu?", "Tudinho! Quer ver?", "Não precisa abrir a boca, meu anjo."] },
  { key: "marlene_teresa", between: ["marlene", "teresa"], turns: ["Dona Teresa, um dueto?", "Bolero ou hino?", "Começa num e termina no outro!"] },
  { key: "ze_carlos_alex", between: ["ze_carlos", "alex"], turns: ["Tem show da banda no sábado?", "Tem! Leva protetor de ouvido.", "Eu levo é a camiseta!"] },
  { key: "tiao_osvaldo", between: ["tiao", "osvaldo"], turns: ["Ainda entregando carta, Osvaldo?", "Só bom-dia, Tião. Pesa menos."] },
  { key: "domino_lanche", between: ["waldir", "osvaldo"], turns: ["Guardei um lugar para você, Osvaldo.", "Para eu perder sentado?", "Para a gente comer antes da partida.", "Ah, Waldir. Aí eu aceito."] },
  { key: "show_juntas", between: ["leticia", "bianca"], turns: ["Fiz uma pulseira de One Direction para você.", "É toda preta!", "Tem uma conta azul. É o seu cabelo.", "Nunca mais tiro."] },
  { key: "fas_figurino", between: ["leticia", "bianca"], turns: ["Costura uma jaqueta de brilho para mim?", "Brilho? Eu trabalho com escuridão.", "Brilho preto?", "Agora falamos a mesma língua."] },
  { key: "croqui", between: ["bianca", "minji"], turns: ["Desenha a minha próxima coleção?", "Claro! Que cores?", "Preto, preto-claro e preto-escuro.", "Vou precisar de mais lápis."] },
  { key: "figurino_banda", between: ["alex", "bianca"], turns: ["A banda precisa de um figurino.", "Preto com renda?", "Somos quatro e um deles é tímido.", "Renda discreta, então."] },
  { key: "pulseira_joana", between: ["leticia", "joana"], turns: ["Joana, esta pulseira é sua!", "Tem o meu pedido preferido escrito?", "Aprendi com você: decorei."] },
  { key: "berco", between: ["renata", "rubens"], turns: ["O berço ficou lindo! Já mostrei ao bairro todo.", "Hum. É só madeira.", "E contei que você chorou na entrega.", "Hum. Era serragem."] },
  { key: "renata_gritaria", between: ["customer", "renata"], turns: ["O que foi aquela gritaria na praça?", "Senta. Quer a versão curta ou a verdadeira?"] },
  { key: "renata_resumo", between: ["waiter", "renata"], turns: ["Renata, perdi alguma coisa ontem?", "Duas brigas, um noivado e um bolo queimado.", "Em um dia só?!", "Foi um dia fraco."] },
  { key: "renata_segredo", between: ["renata", "customer"], turns: ["Isso fica só entre nós, {outro}.", "Claro! Quem mais sabe?", "Só o bairro."] },
  { key: "renata_testemunha", between: ["bia", "renata"], turns: ["Renata, preciso de uma testemunha.", "Para qual dos casos?", "Quantos existem?!", "Puxa a cadeira, Bia."] },
  { key: "renata_domino", between: ["renata", "waldir"], turns: ["Soube que você perdeu no dominó, Waldir.", "Mas foi há dez minutos!", "Eu soube há nove."] },
  { key: "renata_defesa", between: ["patricia", "renata"], turns: ["Andam falando de mim, Renata?", "Andaram. Eu já resolvi.", "Resolveu como?", "Contei uma pior sobre quem falou."] },
  { key: "renata_papagaio", between: ["renata", "otavio"], turns: ["Otávio, o que o papagaio do 302 contou?", "Isso é sigilo veterinário, Renata.", "Pisque uma vez para sim.", "...Pisquei duas."] },
  { key: "madrinha", between: ["renata", "malu"], turns: ["Já escolhi a madrinha do bebê.", "Quem?", "Estou olhando para ela.", "Então eu pago a sobremesa."] },
  { key: "sem_fofoca", between: ["renata", "malu"], turns: ["Malu, o que houve na reunião dos professores?", "Muita coisa. E não vou contar.", "Nem uma pista?", "Come, Renata."] },
  { key: "domino_malu", between: ["malu", "waldir"], turns: ["Bati, Seu Waldir.", "De novo?! Você não tinha aula?", "Tinha intervalo."] },
  { key: "projetor", between: ["malu", "nina"], turns: ["Nina, o projetor da sala morreu de novo.", "Você bateu nele?", "Com delicadeza.", "Aí está o erro."] },
  { key: "passarinho", between: ["dudu", "malu"], turns: ["Malu, passarinho dorme de pé?", "Dorme. O pé trava no galho.", "Eu queria um pé desses!"] },
  { key: "almoco_farid", between: ["malu", "farid"], turns: ["Farid, isso é almoço ou jantar?", "Café da manhã. Acordei agora.", "Os meus alunos dizem o mesmo."] },
  { key: "rima_estrela", between: ["teo", "farid"], turns: ["Farid, o que rima com Saturno?", "Noturno. Soturno. Eu, no terceiro turno.", "Isso já é um poema!"] },
  { key: "historia_estrelas", between: ["samir", "farid"], turns: ["Minha avó contava a história das Três Marias.", "É comprida?", "Terminava quando amanhecia.", "Perfeito. É o meu horário."] },
  { key: "sessao_planetario", between: ["farid", "samir"], turns: ["Guardei um lugar para você no planetário.", "Posso narrar?", "A sessão dura quarenta minutos, Samir.", "Então faço só a introdução."] },
  // The Arabic star names and their meanings are real: check before adding another.
  { key: "estrela_copista", between: ["farid", "samir"], turns: ["Betelgeuse é um nome árabe copiado errado.", "Erro de copista? Adoro! Conta tudo.", "Resumo em uma frase.", "Não se atreva."] },
  { key: "tres_marias", between: ["dudu", "farid"], turns: ["As Três Marias têm outro nome?", "Em árabe: Alnitak, Alnilam e Mintaka.", "Qual delas é a mais velha?", "Vou pedir a certidão."] },
  { key: "cinturao_orion", between: ["farid", "bianca"], turns: ["Mintaka quer dizer cinturão, Bianca.", "O Órion usa um cinto de três estrelas?!", "Há milhões de anos.", "Que acessório! Vou copiar."] },
  { key: "gol_contra", between: ["juninho", "wesley"], turns: ["Fiz três gols ontem!", "Dois. Um foi contra, Juninho.", "Mas foi bonito!"] },
  { key: "falta_um", between: ["caique", "wesley"], turns: ["Tem jogo hoje, Wesley?", "Às dez. Falta um no gol.", "Eu só sei correr.", "Serve. Corre atrás da bola."] },
  { key: "colheres", between: ["bia", "ivo"], turns: ["Sumiram três colheres. Você é suspeito, Ivo.", "Olhe atrás da sua orelha, Bia.", "...Faltam duas."] },
  { key: "brocolis", between: ["dudu", "ivo"], turns: ["Ivo, você faz o brócolis sumir?", "Esse truque é seu, Dudu: abra a boca."] },
  { key: "outra_mao", between: ["malu", "ivo"], turns: ["Hipótese: a moeda está na outra mão.", "Que mão?", "Preciso de mais dados."] },
  { key: "rota_carteiro", between: ["zuleide", "osvaldo"], turns: ["Osvaldo, quantas rodas tem a Filomena?", "Duas, e nunca me deixou na mão.", "Meu caminhão tinha dezoito. Era muito ciúme."] },
  { key: "aula_cinco_minutos", between: ["breno", "patricia"], turns: ["Uma aula de valsa, Patrícia?", "Tenho cinco minutos.", "Dá um giro e meio.", "Marque na agenda!"] },
  { key: "bolero_marlene", between: ["marlene", "breno"], turns: ["Breno, eu canto e você dança?", "Com a bandeja ou sem?", "Com! Aqui se trabalha, meu bem."] },
  { key: "gato_sumido", between: ["bia", "otavio"], turns: ["Doutor, tenho um caso: um gato sumiu.", "Olhou dentro da caixa de papelão?", "...Caso encerrado."] },
  { key: "retrato_pet", between: ["kenji", "otavio"], turns: ["Fotografei o casamento de dois poodles.", "Eu sei. A noiva é minha paciente.", "Chorei muito.", "Ela comentou."] },
  { key: "marido_cheiroso", between: ["amarela", "renata"], turns: ["Meu marido chegou cheiroso. Deve estar me traindo.", "Cheiroso de quê?", "De sabonete.", "Amarela, ele só tomou banho."] },
  { key: "marido_domino", between: ["renata", "amarela"], turns: ["Segui a pista do seu marido.", "É outra? Eu sabia!", "É dominó. Com o Waldir.", "Hm... Muito estranho."] },
  { key: "marido_assobio", between: ["amarela", "renata"], turns: ["Ele deu para assobiar, Renata.", "Assobiar o quê?", "Sei lá! Música de traidor.", "Anotado. Vou apurar."] },
  { key: "marido_waldir", between: ["amarela", "waldir"], turns: ["Waldir, meu marido estava com você ontem?", "Estava. Perdeu quatro partidas.", "E quem mais estava lá?", "O Osvaldo. Perdeu também."] },
  { key: "amarela_nao_sei", between: ["waiter", "amarela"], turns: ["Tudo bem, Dona Amarela?", "Ai que não sei o que...", "O que foi?", "Tô cansada o dia inteiro, tudo eu nessa casa!"] },
  { key: "amarela_frase", between: ["amarela", "customer"], turns: ["Quem corre muito chega. Ou não chega.", "Que... profundo?", "Pois é. Pensa nisso."] },
  { key: "amarela_escada", between: ["amarela", "customer"], turns: ["A vida é igual a uma escada, {outro}.", "Por quê?", "Tem degrau, e se pular um, rola e perde todos."] },
  { key: "vizinho_anda", between: ["amarela", "helena"], turns: ["Helena, o vizinho de cima anda muito.", "Anda como?", "De um lado para o outro.", "É uma sala, Amarela."] },
  { key: "disfarce_bia", between: ["bia", "celia"], turns: ["Bom disfarce, Célia.", "Que Célia? Não conheço nenhuma.", "O seu bigode caiu no suco.", "É para dar sabor."] },
  { key: "canela_bolo", between: ["celia", "lourdes"], turns: ["Este bolo leva canela?", "Quem quer saber?", "Uma cliente comum.", "Cliente comum não cheira o garfo, meu bem."] },
  { key: "voz_conhecida", between: ["customer", "gustavo"], turns: ["Eu conheço a sua voz!", "Geladeira falante, no desenho das oito?", "Não... é a do elevador do shopping!", "Terceiro andar: praça de alimentação."] },
  { key: "voz_dragao", between: ["dudu", "gustavo"], turns: ["Faz a voz do dragão?", "QUEM OUSA PEDIR SOBREMESA?", "Eu! Brigadeiro!", "O dragão também quer."] },
  { key: "voz_noivo", between: ["kenji", "gustavo"], turns: ["O áudio do noivo sumiu. Você dubla o sim?", "Com choro ou sem choro?", "Com. O meu ficou por cima do dele."] },
  { key: "ata_reuniao", between: ["helena", "patricia"], turns: ["Reunião de condomínio, quinta, às sete.", "Quanto tempo?", "A última acabou na sexta.", "Levo café."] },
  { key: "assembleia_sigilo", between: ["helena", "renata"], turns: ["O que se disse na assembleia é sigiloso, Renata.", "Claro. Quer que eu conte como terminou?"] },
  { key: "turno_da_noite", between: ["ulisses", "farid"], turns: ["Viu alguma coisa esta noite, Farid?", "Um cometa. E você?", "Uma mariposa. Dei o nome de Cláudia.", "Troco o cometa por ela."] },
  { key: "sapatinho", between: ["ulisses", "renata"], turns: ["Fiz um sapatinho para o bebê.", "Que lindo! E o outro pé?", "Fica pronto na quinta. Ele tem pressa?"] },
  { key: "ladrao_museu", between: ["bia", "ulisses"], turns: ["Ulisses, já tentaram roubar o museu?", "Uma vez. O ladrão dormiu no banco.", "E o que você fez?", "Cobri com uma manta."] },
  { key: "estatuas", between: ["dudu", "ulisses"], turns: ["As estátuas se mexem de noite?", "Só quando eu pisco.", "E você pisca muito?", "Às três da manhã, bastante."] },
  { key: "cadeira_gamer", between: ["davi", "rubens"], turns: ["Vou comprar uma cadeira gamer, mano.", "Hum. Isso é uma porcaria. Destrói a coluna.", "Mas tem LED!", "Hum. LED não segura coluna."] },
  { key: "dor_nas_costas", between: ["dalva", "davi"], turns: ["E essa dor nas costas, Davi?", "A cadeira gamer resolve. Tá na caixa.", "Sentar direito também. E é de graça."] },
  { key: "mouse_dpi", between: ["davi", "leticia"], turns: ["Meu sonho é um mouse de 1.000.000 de DPI.", "Não muda nada. Você espirra e some da tela.", "Vc não me entende, Letícia."] },
  { key: "led_fps", between: ["davi", "nina"], turns: ["Nina, LED no PC dá mais FPS, né?", "Dá mais conta de luz.", "Mas o vermelho é mais rápido!", "Só no carro de bombeiro."] },
  { key: "agua_gamer", between: ["davi", "dudu"], turns: ["Dudu, isso aqui é água gamer.", "O que ela tem de diferente?", "O rótulo é preto.", "Quero duas!"] },
  { key: "monitor_quadros", between: ["davi", "kenji"], turns: ["Meu próximo monitor faz 500 quadros por segundo.", "Já chorei com 24, no cinema.", "Imagina com 500, então!", "Não tenho lenço para isso."] },
  { key: "prova_davi", between: ["teresa", "davi"], turns: ["Estudou para a prova, Davi?", "Mt, Dona Teresa. Abri o livro e td.", "E leu?", "Aí já é outra fase."] },
  { key: "gib_do_jogo", between: ["davi", "zuleide"], turns: ["O gib daqui é igualzinho ao do meu jogo!", "E no jogo também é de comer com a mão?", "Lá a gente só passa por cima correndo.", "Que desperdício, menino."] },
];

/** Thanks on the way out. Faith is part of how some people are kind, and the staff answers in kind. */
const FAREWELLS: readonly Dialogue[] = (
  [
    { key: "tchau_delicia", between: ["customer", "waiter"], turns: ["Valeu, {outro}! Estava uma delícia.", "A casa agradece! Volte sempre."] },
    { key: "tchau_capricho", between: ["customer", "waiter"], turns: ["Agradeço o capricho, {outro}!", "É um prazer cuidar de vocês."] },
    { key: "tchau_cozinha", between: ["customer", "waiter"], turns: ["Meus parabéns para a cozinha!", "Pode deixar que eu aviso, {outro}!"] },
    { key: "tchau_amanha", between: ["customer", "waiter"], turns: ["Muita gentileza a sua, {outro}. Até amanhã!", "Sua mesa vai estar esperando."] },
    { key: "tchau_filomena", between: ["osvaldo", "waiter"], turns: ["Obrigado, {outro}! A Filomena também agradece.", "Bom pedal, Seu Osvaldo!"] },
    { key: "tchau_desenho", between: ["minji", "waiter"], turns: ["Obrigada! Deixei um desenho no guardanapo.", "Esse vai para a parede, Min-ji!"] },
    { key: "tchau_rubens", between: ["rubens", "waiter"], turns: ["Hum. Obrigado. De coração.", "Isso foi um sorriso, Rubens?"] },
    { key: "tchau_dudu", between: ["dudu", "waiter"], turns: ["Obrigado, {outro}! Posso voltar em cinco minutos?", "Pode até em quatro, Dudu!"] },
    { key: "tchau_samir", between: ["samir", "waiter"], turns: ["Obrigado, {outro}. Amanhã conto o resto.", "Vou dormir pensando no final, Samir!"] },
    { key: "bencao_todos", between: ["teresa", "waiter"], turns: ["Obrigada, meu bem. Que Deus esteja com vocês!", "Amém, Dona Teresa! E com a senhora também."] },
    { key: "bencao_maos", between: ["teresa", "waiter"], turns: ["Deus abençoe as mãos que cozinharam!", "Amém! Vou contar na cozinha, vão adorar."] },
    { key: "bencao_caminho", between: ["teresa", "waiter"], turns: ["Fique com Deus, {outro}.", "Vá com Deus, Dona Teresa. Até breve!"] },
    { key: "axe_casa", between: ["dalva", "waiter"], turns: ["Obrigada, {outro}. Muito axé para esta casa!", "Axé, Dalva! A casa é sua também."] },
    { key: "axe_oxala", between: ["dalva", "waiter"], turns: ["Que Oxalá ilumine o seu caminho, {outro}!", "O seu também, Dalva! Que coisa boa de ouvir."] },
    { key: "axe_maos", between: ["dalva", "waiter"], turns: ["Axé para as mãos que fizeram esta comida!", "Axé! Vou contar na cozinha, vão adorar."] },
    { key: "tchau_bianca", between: ["bianca", "waiter"], turns: ["Obrigada, {outro}! Seu avental merece uma renda.", "Só se for preta, Bianca!"] },
    { key: "tchau_leticia", between: ["leticia", "waiter"], turns: ["Obrigada! Deixei uma pulseirinha na mesa.", "Já está no meu pulso, Letícia!"] },
    { key: "tchau_renata", between: ["renata", "waiter"], turns: ["Obrigada, {outro}! Qualquer novidade, me liga.", "Renata, você vai saber antes de mim!"] },
    { key: "paz_amarela", between: ["amarela", "waiter"], turns: ["Fica na paz do Senhor, {outro}.", "Amém, Dona Amarela! A senhora também."] },
    { key: "bencao_amarela", between: ["amarela", "waiter"], turns: ["Deus abençoe. Estava gostoso, infelizmente.", "Amém! Vou contar na cozinha, vão adorar."] },
    { key: "oracao_amarela", between: ["amarela", "waiter"], turns: ["Vou orar por você, {outro}. Essa bandeja pesa.", "Amém, Dona Amarela! Pesa mesmo."] },
    { key: "tchau_celia", between: ["celia", "waiter"], turns: ["Esta cliente anônima agradece.", "Volte sempre, Célia!"] },
    { key: "tchau_gustavo", between: ["gustavo", "waiter"], turns: ["Obrigado! E assim termina mais um episódio.", "Não perco o próximo, Gustavo!"] },
    { key: "tchau_davi", between: ["davi", "waiter"], turns: ["Vlw, {outro}! Tmj.", "Tamo junto, Davi. E senta direito!"] },
  ] satisfies Dialogue[]
).map((dialogue) => ({ ...dialogue, farewell: true }));

/** Greetings of three regulars, answered the way they were given. */
const BLESSINGS: readonly Dialogue[] = [
  { key: "bencao_chegada", between: ["teresa", "waiter"], turns: ["Deus abençoe o seu dia, {outro}!", "Amém, Dona Teresa! O seu também."] },
  { key: "sarava_chegada", between: ["dalva", "waiter"], turns: ["Saravá, {outro}! Tudo em paz?", "Saravá, Dalva! Melhor agora, com você aqui."] },
  { key: "paz_chegada", between: ["amarela", "waiter"], turns: ["A paz do Senhor, {outro}. Que dia, viu?", "Amém, Dona Amarela! Senta que melhora."] },
];

/** Two friends of different faiths, each curious and glad about the other's. */
const FAITH: readonly Dialogue[] = [
  {
    key: "fe_missa",
    between: ["dalva", "teresa"],
    rare: true,
    turns: ["Como foi a missa hoje, Teresa?", "Linda! O coral cantou inteiro no tom.", "Que alegria! Queria ter ouvido.", "Venha um dia, guardo um lugar para você."],
  },
  {
    key: "fe_gira",
    between: ["teresa", "dalva"],
    rare: true,
    turns: ["E a gira de ontem, Dalva, foi boa?", "Foi linda! Casa cheia e muita paz.", "Fico feliz! Dá para ver no seu sorriso."],
  },
  {
    key: "fe_vela",
    between: ["teresa", "dalva"],
    rare: true,
    turns: ["Lembrei de você nas minhas orações.", "E eu acendi uma vela para o seu anjo da guarda.", "Então estamos bem cuidadas!"],
  },
  {
    key: "fe_festa",
    between: ["dalva", "teresa"],
    rare: true,
    turns: ["Teresa, a festa do terreiro é sábado.", "Posso levar um bolo?", "Deve! E a sua quermesse?", "No outro sábado. Conto com você!"],
  },
  {
    key: "fe_ervas",
    between: ["dalva", "teresa"],
    rare: true,
    turns: ["Trouxe alecrim da horta para você.", "Que carinho! Vai perfumar a casa toda.", "Vai com axé!", "Amém, minha amiga!"],
  },
];

/** Renata always has news. When she leaves without a word, people suspect something big is coming. */
const SILENCE: readonly Dialogue[] = (
  [
    { key: "renata_calada", between: ["customer", "customer"], turns: ["A Renata saiu sem dizer nada?", "Nem uma palavra.", "Ih. Vem bomba por aí."] },
    { key: "renata_calada_equipe", between: ["waiter", "waiter"], turns: ["A Renata foi embora calada.", "Calada?! A Renata?", "Segura firme a bandeja. Vem coisa grande."] },
    { key: "renata_calada_noivados", between: ["customer", "waiter"], turns: ["Você viu? A Renata não contou nada hoje.", "Vi. Da última vez, foram dois noivados.", "E desta vez?", "Nem quero saber. Quero, sim."] },
    { key: "renata_calada_ceu", between: ["waiter", "customer"], turns: ["Silêncio da Renata é igual a céu parado.", "Antes da tempestade?", "Antes da notícia."] },
    { key: "renata_calada_pista", between: ["bia", "customer"], turns: ["A Renata saiu em silêncio. Isso é uma pista.", "Pista de quê?", "De que alguém aqui aprontou."] },
    { key: "renata_calada_domino", between: ["waldir", "customer"], turns: ["A Renata passou e nem falou do meu dominó.", "E isso não é bom?", "É péssimo. Ela está guardando para depois."] },
    { key: "renata_calada_malu", between: ["malu", "customer"], turns: ["A Renata não me contou nada. Nada!", "Vai ver não tem novidade.", "Sempre tem. Ela só está escolhendo a hora."] },
  ] satisfies Dialogue[]
).map((dialogue) => ({ ...dialogue, about: "renata", tone: "whisper" }));

export const DIALOGUES: readonly Dialogue[] = [...GENERAL, ...CURB, ...FEUDS, ...FRIENDS, ...SILENCE, ...FAREWELLS, ...BLESSINGS, ...FAITH];
