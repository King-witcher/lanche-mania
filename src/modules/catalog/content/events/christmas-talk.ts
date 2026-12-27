import type { Dialogue, EventTalk } from "../../types";

/**
 * Said from December 23rd to January 6th, so nothing here counts on the 25th being still to come or already gone. Who
 * they are comes first here too (docs/characters.md): Teresa, Dalva and Amarela bless the same number of times, and
 * Samir and Farid wish happy holidays, with nothing about faith.
 */
const LINES: EventTalk["lines"] = {
  teo: { arrive: ["Achei a rima de Natal: panetone com telefone."], enjoy: ["Isto tem gosto de manhã de Natal."] },
  nina: { arrive: ["Consertei onze pisca-piscas esta semana. Onze!"], enjoy: ["Melhor que ferramenta nova embrulhada!"] },
  osvaldo: { arrive: ["No meu tempo, eu entregava as cartas para o Papai Noel."], enjoy: ["Com isso eu alcanço até o trenó!"] },
  bia: { arrive: ["Amigo secreto é o meu caso preferido do ano."], enjoy: ["Caso resolvido: o presente era este prato."] },
  caique: { arrive: ["Corri dez quilômetros de gorro de Papai Noel. Que calor!"], enjoy: ["Ceia também é carboidrato!"] },
  lourdes: { arrive: ["Fiz rabanada. O segredo? Continua sendo segredo."], enjoy: ["Feito com amor, meu bem. Natal é isso."] },
  rubens: { arrive: ["Hum. Feliz Natal. Pronto, falei."], enjoy: ["Hum. Melhor que panetone. E eu gosto de panetone."] },
  aurora: { arrive: ["Já passei Natal na neve. Prefiro aqui, com vocês!"], enjoy: ["Gente, não comi ceia melhor em lugar nenhum!"] },
  dudu: { arrive: ["O Papai Noel come aqui? E a rena? Rena come coxinha?"], enjoy: ["Eu me comportei o ano todo! Quase todo!"] },
  patricia: { arrive: ["Pus o Natal na agenda. Das oito às oito e quinze."], enjoy: ["Melhor confraternização do ano. E sem crachá."] },
  alex: { arrive: ["Esta semana a banda se chama As Renas Elétricas."], enjoy: ["Isto aqui pede um solo de sino."] },
  waldir: { arrive: ["Dominó de Natal vale panetone. Já ganhei quatro."], enjoy: ["Isto, sim, é presente de campeão!"] },
  kenji: { arrive: ["Fotografei uma ceia inteira. Chorei na rabanada."], enjoy: ["O Natal me emociona. Este prato também."] },
  samir: { arrive: ["Livro é o melhor presente: já vem com história."], enjoy: ["Boa mesa e boa companhia. O resto é papel de presente."] },
  oksana: { arrive: ["Batizei o pinheiro da loja de Nicolau. Ele adorou!"], enjoy: ["Estou brilhando feito pinheiro enfeitado!"] },
  minji: { arrive: ["Desenhei todo mundo de gorro de Papai Noel. Todo mundo."], enjoy: ["Achei as cores do meu cartão de Natal."] },
  teresa: { arrive: ["Feliz Natal, gente querida! O coral está uma beleza."], enjoy: ["Nota dez, com a estrela da árvore."] },
  dalva: { arrive: ["Feliz Natal, minha gente! Muita paz para esta casa."], enjoy: ["Mesa partilhada é o melhor presente."] },
  bianca: { arrive: ["Meu gorro de Papai Noel é preto. Com renda."], enjoy: ["Se fosse presente, eu embrulhava em papel preto."] },
  leticia: { arrive: ["Meu pisca-pisca entrou em loop infinito. Perfeito!"], enjoy: ["Este prato entrou na minha playlist de Natal."] },
  renata: { arrive: ["Já sei quem tirou quem no amigo secreto. Todos."], enjoy: ["O bebê chutou. Acho que quer panetone."] },
  malu: { arrive: ["Corrigi a última prova. Foi o meu presente de Natal."], enjoy: ["Que delícia. E nenhuma prova embaixo do prato."] },
  farid: {
    arrive: ["Árvore com estrela na ponta. Enfim, decoração séria."],
    enjoy: ["Brilha mais que pisca-pisca. E eu entendo de brilho."],
  },
  zuleide: { arrive: ["Trenó sem freio? Eu dirigia."], enjoy: ["Por este prato eu puxava até o trenó."] },
  breno: { arrive: ["Até sino de Natal tem compasso. Dois pra lá..."], enjoy: ["Este prato merece a primeira dança da festa."] },
  otavio: { arrive: ["Atendi uma rena hoje. Era um cachorro de tiara."], enjoy: ["As renas iam pedir para repetir."] },
  amarela: { arrive: ["Meu marido embrulhou um presente. Para quem?"], enjoy: ["Natal é uma vez por ano. No resto do ano, não é."] },
  celia: { arrive: ["Sou só uma ajudante do Papai Noel. De bigode."], enjoy: ["Que ceia primorosa! Digo... feliz Natal, né?"] },
  gustavo: { arrive: ["HO, HO, HO! Desculpa. Força do hábito."], enjoy: ["E, naquele Natal... ele pediu mais um."] },
  ulisses: { arrive: ["Tricotei um gorro de Natal para cada estátua."], enjoy: ["Quentinho. Igual a meia de Natal."] },
  helena: { arrive: ["Comunicado: pisca-pisca, só até as dez."], enjoy: ["Vai constar na ata da ceia: delicioso."] },
  davi: { arrive: ["Pedi um PC gamer pro Papai Noel. Ele visualizou e só."], enjoy: ["Melhor presente do ano, papo reto."] },
};

const FAREWELLS: readonly Dialogue[] = (
  [
    { key: "natal_tchau", between: ["customer", "waiter"], turns: ["Feliz Natal, {outro}!", "Feliz Natal! Volte sempre."] },
    {
      key: "natal_tchau_delicia",
      between: ["customer", "waiter"],
      turns: ["Estava uma delícia. Feliz Natal!", "A casa agradece. Feliz Natal, {outro}!"],
    },
    {
      key: "natal_tchau_cozinha",
      between: ["customer", "waiter"],
      turns: ["Feliz Natal para a cozinha inteira!", "Pode deixar que eu aviso, {outro}!"],
    },
    {
      key: "natal_tchau_festas",
      between: ["customer", "waiter"],
      turns: ["Boas festas, {outro}!", "Para você também! Guarde espaço para a rabanada."],
    },
    {
      key: "natal_tchau_familia",
      between: ["customer", "waiter"],
      turns: ["Feliz Natal para você e a família, {outro}!", "Para a sua também! Com muita sobremesa."],
    },
    {
      key: "natal_tchau_presente",
      between: ["customer", "waiter"],
      turns: ["Este lanche foi o meu presente. Boas festas!", "E nem precisou de laço, {outro}!"],
    },
    {
      key: "natal_tchau_treno",
      between: ["customer", "waiter"],
      turns: ["Já vou, {outro}. Feliz Natal!", "Feliz Natal! Cuidado com o trenó na saída."],
    },
    {
      key: "natal_tchau_teo",
      between: ["teo", "waiter"],
      turns: ["Feliz Natal, {outro}. Tem um poema no guardanapo.", "Vou ler na ceia, Téo!"],
    },
    {
      key: "natal_tchau_nina",
      between: ["nina", "waiter"],
      turns: ["Feliz Natal! Se o pisca-pisca pifar, me chama!", "Já pifou, Nina. Feliz Natal!"],
    },
    {
      key: "natal_tchau_osvaldo",
      between: ["osvaldo", "waiter"],
      turns: ["Feliz Natal, {outro}! A Filomena está de sininho.", "Feliz Natal aos dois, Seu Osvaldo!"],
    },
    {
      key: "natal_tchau_bia",
      between: ["bia", "waiter"],
      turns: ["Feliz Natal! Já deduzi o que tem no meu embrulho.", "Detetive nunca ganha surpresa, Bia!"],
    },
    {
      key: "natal_tchau_caique",
      between: ["caique", "waiter"],
      turns: ["Feliz Natal, {outro}! Vou correndo para a ceia.", "Correndo mesmo, né, Caíque?"],
    },
    {
      key: "natal_tchau_lourdes",
      between: ["lourdes", "waiter"],
      turns: ["Feliz Natal, meu bem! Leva um casaquinho.", "Em pleno verão, Dona Lourdes?"],
    },
    {
      key: "natal_tchau_rubens",
      between: ["rubens", "waiter"],
      turns: ["Hum. Feliz Natal. Fiz isto para a casa.", "Um trenó de madeira! Rubens, que lindo!"],
    },
    {
      key: "natal_tchau_aurora",
      between: ["aurora", "waiter"],
      turns: ["Feliz Natal, gente! Este ano eu fico por aqui.", "Então a festa está completa, Aurora!"],
    },
    {
      key: "natal_tchau_dudu",
      between: ["dudu", "waiter"],
      turns: ["Feliz Natal! O Papai Noel sabe onde eu moro?", "Sabe, Dudu. E sabe dos brigadeiros também."],
    },
    {
      key: "natal_tchau_patricia",
      between: ["patricia", "waiter"],
      turns: ["Feliz Natal! Tenho ceia em cinco minutos.", "Então vai, Patrícia! Feliz Natal!"],
    },
    {
      key: "natal_tchau_alex",
      between: ["alex", "waiter"],
      turns: ["Feliz Natal, {outro}! Sábado tem show com sinos.", "Levo o protetor de ouvido, Alex!"],
    },
    {
      key: "natal_tchau_waldir",
      between: ["waldir", "waiter"],
      turns: ["Feliz Natal! O campeão vai descansar.", "Feliz Natal, Seu Waldir! O Osvaldo agradece."],
    },
    {
      key: "natal_tchau_kenji",
      between: ["kenji", "waiter"],
      turns: ["Feliz Natal, {outro}. Já vou, antes que eu chore.", "Tarde demais, Kenji. Toma um guardanapo."],
    },
    {
      key: "natal_tchau_samir",
      between: ["samir", "waiter"],
      turns: ["Boas festas, {outro}! Isso me lembra uma história...", "Conta na volta, Samir! Boas festas!"],
    },
    {
      key: "natal_tchau_oksana",
      between: ["oksana", "waiter"],
      turns: ["Feliz Natal! Deixei uma flor para a equipe.", "Que linda! Já tem nome, Oksana?"],
    },
    {
      key: "natal_tchau_minji",
      between: ["minji", "waiter"],
      turns: ["Feliz Natal! Deixei um cartão na mesa.", "Somos nós de rena, Min-ji?!"],
    },
    {
      key: "natal_bencao_teresa",
      between: ["teresa", "waiter"],
      turns: ["Feliz Natal! Deus abençoe a sua família.", "Amém, Dona Teresa! A da senhora também."],
    },
    {
      key: "natal_axe_dalva",
      between: ["dalva", "waiter"],
      turns: ["Feliz Natal! Muito axé para a sua família.", "Axé, Dalva! Para a sua também."],
    },
    {
      key: "natal_bencao_amarela",
      between: ["amarela", "waiter"],
      turns: ["Deus abençoe o seu Natal. O meu vem com louça.", "Amém, Dona Amarela! O da senhora também."],
    },
    {
      key: "natal_tchau_bianca",
      between: ["bianca", "waiter"],
      turns: ["Feliz Natal, {outro}! O seu é o do papel preto.", "Todos são de papel preto, Bianca!"],
    },
    {
      key: "natal_tchau_leticia",
      between: ["leticia", "waiter"],
      turns: ["Feliz Natal! Tem pulseirinha para a equipe toda.", "A minha já está no pulso, Letícia!"],
    },
    {
      key: "natal_tchau_renata",
      between: ["renata", "waiter"],
      turns: ["Feliz Natal! Volto com as novidades da ceia.", "Guardo a sua cadeira, Renata!"],
    },
    {
      key: "natal_tchau_malu",
      between: ["malu", "waiter"],
      turns: ["Feliz Natal, {outro}. Enfim, férias!", "E as provas, Malu?", "Que provas?"],
    },
    {
      key: "natal_tchau_farid",
      between: ["farid", "waiter"],
      turns: ["Boas festas! Se vir um trenó no céu, me ligue.", "Você tem o telescópio, Farid!"],
    },
    {
      key: "natal_tchau_zuleide",
      between: ["zuleide", "waiter"],
      turns: ["Feliz Natal, {outro}! Vou pelo atalho.", "Então chega na Páscoa, Zuleide!"],
    },
    { key: "natal_tchau_breno", between: ["breno", "waiter"], turns: ["Feliz Natal! Saio em passo de valsa.", "Olha o degrau, Breno!"] },
    {
      key: "natal_tchau_otavio",
      between: ["otavio", "waiter"],
      turns: ["Feliz Natal! Os bichos mandam lembranças.", "Um abraço no papagaio, Otávio!"],
    },
    { key: "natal_tchau_celia", between: ["celia", "waiter"], turns: ["Feliz Natal! Assinado: uma cliente comum.", "Feliz Natal, Célia!"] },
    {
      key: "natal_tchau_gustavo",
      between: ["gustavo", "waiter"],
      turns: ["HO, HO, HO! Feliz Natal!", "Era você no trenó do shopping, Gustavo?!"],
    },
    {
      key: "natal_tchau_ulisses",
      between: ["ulisses", "waiter"],
      turns: ["Feliz Natal, {outro}. Tricotei uma meia para você.", "E a outra, Ulisses?", "No próximo Natal."],
    },
    {
      key: "natal_tchau_helena",
      between: ["helena", "waiter"],
      turns: ["Comunicado: feliz Natal a todos.", "Aprovado por unanimidade, Helena!"],
    },
    {
      key: "natal_tchau_davi",
      between: ["davi", "waiter"],
      turns: ["Flz Natal, {outro}! Tmj.", "Feliz Natal, Davi! E senta direito na ceia!"],
    },
  ] satisfies Dialogue[]
).map((dialogue) => ({ ...dialogue, farewell: true }));

const CONVERSATIONS: readonly Dialogue[] = [
  { key: "natal_oi", between: ["waiter", "customer"], turns: ["Feliz Natal, {outro}!", "Feliz Natal! Que bom estar aqui."] },
  {
    key: "natal_trabalho",
    between: ["customer", "waiter"],
    turns: ["Trabalhando no Natal, {outro}?", "Com esta companhia, nem parece trabalho."],
  },
  {
    key: "natal_rabanadas",
    between: ["waiter", "customer"],
    turns: ["Quantas rabanadas você já comeu, {outro}?", "Parei de contar na sexta. A rabanada, não o dia."],
  },
  {
    key: "natal_amigo_secreto",
    between: ["waiter", "waiter"],
    turns: ["Quem você tirou no amigo secreto?", "Se eu contar, deixa de ser secreto."],
  },
  {
    key: "natal_presente_escondido",
    between: ["waiter", "waiter"],
    turns: ["{outro}, onde você escondeu o meu presente?", "Escondi tão bem que não acho mais."],
  },
  {
    key: "natal_uva_passa",
    between: ["customer", "customer"],
    turns: ["Uva-passa no arroz, {outro}: sim ou não?", "Melhor não arriscar a amizade."],
  },
  { key: "natal_panetone", between: ["customer", "customer"], turns: ["Panetone ou chocotone?", "Os dois. É Natal!"] },
  {
    key: "natal_mesa",
    between: ["customer", "customer"],
    turns: ["Feliz Natal, {outro}!", "Feliz Natal! Já é a segunda ceia de hoje?", "Terceira."],
  },
  {
    key: "natal_carona",
    at: "curb",
    between: ["customer", "customer"],
    turns: ["Será que o carro vem puxado por renas?", "Se vier, eu vou na frente."],
  },
  {
    key: "natal_carona_tchau",
    at: "curb",
    between: ["customer", "customer"],
    turns: ["Feliz Natal, {outro}! Boa viagem.", "Feliz Natal! E não durma em cima do panetone."],
  },
  {
    key: "natal_rabanada_seca",
    between: ["lourdes", "cida"],
    tone: "feud",
    turns: ["A sua rabanada ficou seca, Cida.", "Seca ficou a travessa: não sobrou uma!"],
  },
  {
    key: "natal_ho_ho_ho",
    between: ["helena", "gustavo"],
    tone: "feud",
    turns: ["Quem gritou HO, HO, HO depois das dez?", "Foi o Papai Noel, Helena.", "Ele não consta na lista de moradores."],
  },
  {
    key: "natal_radio",
    between: ["ze_carlos", "marlene"],
    tone: "feud",
    turns: ["Chega de sino no rádio, Marlene.", "É bolero de Natal, Zé!", "Tem guitarra?", "Tem coração."],
  },
  {
    key: "natal_domino",
    between: ["waldir", "osvaldo"],
    turns: ["Embrulhei o seu presente, Osvaldo.", "É a peça que sumiu do dominó?", "...Finge surpresa."],
  },
  {
    key: "natal_chamine",
    between: ["dudu", "lourdes"],
    turns: [
      "Vó, como o Papai Noel entra sem chaminé?",
      "Eu deixo a porta encostada, meu bem.",
      "E se entrar uma rena?",
      "Ponho mais um prato.",
    ],
  },
  {
    key: "natal_chave_de_fenda",
    between: ["teo", "nina"],
    turns: ["Embrulhei uma coisa para você.", "É uma chave de fenda?!", "É um poema sobre uma chave de fenda.", "Melhor ainda!"],
  },
  {
    key: "natal_pista",
    between: ["bia", "renata"],
    turns: ["Renata, quem me tirou no amigo secreto?", "Detetive não pede cola, Bia.", "Só uma pista!", "Usa bigode."],
  },
  {
    key: "natal_gorros",
    between: ["dudu", "ulisses"],
    turns: ["Estátua ganha presente de Natal?", "Este ano, todas ganharam gorro.", "Até o cavalo?", "O cavalo ganhou dois."],
  },
  {
    key: "natal_arvore_preta",
    between: ["leticia", "bianca"],
    turns: ["Vamos montar uma árvore juntas?", "Só se for preta.", "Com pisca-pisca?", "Prateado. Fechado."],
  },
  {
    key: "natal_pacote",
    between: ["amarela", "renata"],
    turns: [
      "Meu marido está escondendo um pacote, Renata.",
      "É o seu presente, Amarela.",
      "Presente para quem?!",
      "...Para você, Amarela.",
    ],
  },
  {
    key: "natal_fe",
    between: ["teresa", "dalva"],
    rare: true,
    turns: [
      "Feliz Natal, Dalva! Trouxe rabanada para você.",
      "E eu, alecrim para a sua ceia.",
      "Deus te abençoe, minha amiga!",
      "E muito axé para a sua casa!",
    ],
  },
];

export const CHRISTMAS_TALK: EventTalk = { lines: LINES, dialogues: [...FAREWELLS, ...CONVERSATIONS] };
