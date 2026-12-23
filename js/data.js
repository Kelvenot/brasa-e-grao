/* ==========================================================================
   BRASA & GRÃO — Dados dos Micro-Lotes, Curvas de Torra e Métodos de Extração
   Script clássico (namespace window.BrasaEGrao) para funcionar via file:// e http://
   ========================================================================== */

(function (global) {
  'use strict';

  const LOTS = [
    {
      id: 'mantiqueira-048',
      code: 'LOTE #048',
      name: 'Alto do Capivari',
      region: 'Serra da Mantiqueira, MG',
      producer: 'Sítio Vista Alta · Família Nogueira',
      altitude: '1.380 m',
      variety: 'Bourbon Amarelo',
      process: 'Cereja Descascado',
      roastProfile: 'clara',
      roastLabel: 'Torra Clara',
      scaScore: 89.5,
      price: 68.0,
      weight: '250 g',
      harvest: 'Safra 2026',
      status: 'Disponível · Torra semanal',
      image: 'assets/images/lot-mantiqueira.jpg',
      imageAlt: 'Embalagem creme de papel algodão do lote Alto do Capivari sobre pedra travertino com grãos torrados e colher de latão',
      notes: ['Mel de florada', 'Pêssego branco', 'Avelã tostada'],
      summary: 'Acidez cítrica luminosa sustentada por doçura sedosa de mel silvestre e finalização longa de amêndoa doce.',
      metrics: {
        sweetness: 92,
        acidity: 88,
        body: 76
      },
      radar: {
        acidez: 88,
        docura: 92,
        corpo: 76,
        aroma: 94,
        finalizacao: 89,
        complexidade: 90
      },
      fermentation: 'Secagem suspensa em terreiro de tela por 18 dias com reviragem manual a cada duas horas.',
      waterTemp: '93 °C',
      idealMethod: 'V60 ou Chemex'
    },
    {
      id: 'caparao-051',
      code: 'LOTE #051',
      name: 'Nevoeiro do Caparaó',
      region: 'Alto Caparaó, ES/MG',
      producer: 'Fazenda Pedra Menina · Família Duarte',
      altitude: '1.460 m',
      variety: 'Catuaí Vermelho',
      process: 'Fermentação Lática',
      roastProfile: 'media',
      roastLabel: 'Torra Média',
      scaScore: 91.0,
      price: 76.0,
      weight: '250 g',
      harvest: 'Safra 2026',
      status: 'Últimas 18 unidades',
      image: 'assets/images/lot-caparao.jpg',
      imageAlt: 'Embalagem verde-floresta do lote Nevoeiro do Caparaó sobre ardósia com cerejas de café maduras e flores secas de jasmim',
      notes: ['Jasmim branco', 'Frutas vermelhas', 'Açúcar mascavo'],
      summary: 'Micro-lote de altitude extrema com fermentação controlada de 72 horas, revelando camadas florais e cremosidade vibrante.',
      metrics: {
        sweetness: 90,
        acidity: 91,
        body: 84
      },
      radar: {
        acidez: 91,
        docura: 90,
        corpo: 84,
        aroma: 96,
        finalizacao: 92,
        complexidade: 95
      },
      fermentation: 'Fermentação anaeróbica lática por 72 horas a 18 °C seguida de secagem lenta à sombra por 22 dias.',
      waterTemp: '92 °C',
      idealMethod: 'V60 ou AeroPress'
    },
    {
      id: 'cerrado-039',
      code: 'LOTE #039',
      name: 'Chapada de Fogo',
      region: 'Cerrado Mineiro, MG',
      producer: 'Estância Sol Nascente · Família Lacerda',
      altitude: '1.190 m',
      variety: 'Mundo Novo',
      process: 'Natural',
      roastProfile: 'escura',
      roastLabel: 'Torra Média-Escura',
      scaScore: 87.5,
      price: 59.0,
      weight: '250 g',
      harvest: 'Safra 2026',
      status: 'Disponível · Ideal para espresso',
      image: 'assets/images/lot-cerrado.jpg',
      imageAlt: 'Embalagem terracota do lote Chapada de Fogo sobre carvalho escuro com grãos de espresso, raspas de chocolate amargo e avelãs',
      notes: ['Chocolate 70%', 'Avelã torrada', 'Caramelo salgado'],
      summary: 'Corpo aveludado e doçura caramelizada com baixíssima adstringência. Desenvolvido para extrações de alta pressão e moka.',
      metrics: {
        sweetness: 88,
        acidity: 62,
        body: 95
      },
      radar: {
        acidez: 62,
        docura: 88,
        corpo: 95,
        aroma: 87,
        finalizacao: 90,
        complexidade: 82
      },
      fermentation: 'Natural integral secando ao sol controlado em pátio de tijolo refratário por 16 dias.',
      waterTemp: '90 °C',
      idealMethod: 'Espresso ou Prensa'
    }
  ];

  const RADAR_AXES = [
    { key: 'acidez', label: 'Acidez' },
    { key: 'docura', label: 'Doçura' },
    { key: 'corpo', label: 'Corpo' },
    { key: 'aroma', label: 'Aroma' },
    { key: 'finalizacao', label: 'Final' },
    { key: 'complexidade', label: 'Complex.' }
  ];

  // Pontos de tempo (s), temperatura (°C), RoR (°C/min) e fase
  const ROAST_CURVES = {
    clara: {
      id: 'clara',
      label: 'Torra Clara',
      subtitle: 'Realce floral e acidez cristalina',
      totalTime: 570, // 9:30
      dropTemp: 204,
      devPercent: '14,2%',
      points: [
        { t: 0, temp: 196, ror: 0, phase: 'Carga do Tambor', desc: 'Os grãos verdes entram no tambor de ferro fundido pré-aquecido a 196 °C, iniciando o choque térmico inicial.' },
        { t: 88, temp: 96, ror: 2.5, phase: 'Turning Point', desc: 'Temperatura interna atinge o vale térmico em 1:28 e começa a subir de forma estável e limpa.' },
        { t: 255, temp: 152, ror: 11.4, phase: 'Fim da Secagem', desc: 'A umidade livre do grão evapora; a cor muda do verde-oliva para o dourado amarelado com aroma de palha e feno.' },
        { t: 385, temp: 178, ror: 9.2, phase: 'Reação de Maillard', desc: 'Açúcares e aminoácidos reagem formando centenas de compostos aromáticos doces e notas de nozes e mel.' },
        { t: 489, temp: 196, ror: 6.4, phase: 'Primeiro Crack', desc: 'A pressão de vapor rompe a parede celular do grão. É o instante decisivo que define o brilho ácido da xícara.' },
        { t: 570, temp: 204, ror: 3.8, phase: 'Descarga · Clara', desc: 'Desenvolvimento curto de 14,2% preserva as notas florais, cítricas e a delicadeza do terroir de altitude.' }
      ]
    },
    media: {
      id: 'media',
      label: 'Torra Média',
      subtitle: 'Equilíbrio entre fruta, mel e estrutura',
      totalTime: 630, // 10:30
      dropTemp: 211,
      devPercent: '18,6%',
      points: [
        { t: 0, temp: 200, ror: 0, phase: 'Carga do Tambor', desc: 'Tambor equilibrado com calor radiante para conduzir uma penetração homogênea até o centro do grão.' },
        { t: 92, temp: 98, ror: 2.8, phase: 'Turning Point', desc: 'Recuperação suave que evita chamuscamento nas pontas dos grãos mais densos.' },
        { t: 270, temp: 154, ror: 10.8, phase: 'Fim da Secagem', desc: 'Umidade controlada prepara o grão para uma reação de Maillard prolongada e doce.' },
        { t: 410, temp: 181, ror: 8.6, phase: 'Reação de Maillard', desc: 'Caramelização progressiva aprofunda aromas de açúcar mascavo, frutas secas e amêndoas.' },
        { t: 513, temp: 197, ror: 5.9, phase: 'Primeiro Crack', desc: 'Início cadenciado da expansão. Reduzimos a chama para desacelerar o RoR sem travar a curva.' },
        { t: 630, temp: 211, ror: 3.2, phase: 'Descarga · Média', desc: 'Desenvolvimento de 18,6% harmoniza doçura caramelizada com acidez suculenta e corpo macio.' }
      ]
    },
    escura: {
      id: 'escura',
      label: 'Torra Média-Escura',
      subtitle: 'Corpo denso, chocolate amargo e crema',
      totalTime: 700, // 11:40
      dropTemp: 219,
      devPercent: '22,8%',
      points: [
        { t: 0, temp: 204, ror: 0, phase: 'Carga do Tambor', desc: 'Início vigoroso em tambor quente para maximizar solubilidade em extrações sob pressão.' },
        { t: 96, temp: 101, ror: 3.1, phase: 'Turning Point', desc: 'Base térmica sólida para conduzir o desenvolvimento completo sem amargor cinzento.' },
        { t: 280, temp: 156, ror: 10.2, phase: 'Fim da Secagem', desc: 'Transição uniforme do amarelado para o canela claro, com energia acumulada estável.' },
        { t: 430, temp: 184, ror: 8.1, phase: 'Reação de Maillard', desc: 'Notas de cacau tostado, especiarias e caramelo escuro ganham protagonismo no tambor.' },
        { t: 540, temp: 199, ror: 5.4, phase: 'Primeiro Crack', desc: 'Estrutura celular abre totalmente; a energia interna prepara o grão para óleos sutis.' },
        { t: 700, temp: 219, ror: 2.6, phase: 'Descarga · Média-Escura', desc: 'Resfriamento imediato em bandeja de latão garante crema persistente e doçura de chocolate 70%.' }
      ]
    }
  };

  const METHODS = [
    {
      id: 'v60',
      name: 'Hario V60',
      tagline: 'Clareza aromática e camadas cítricas',
      defaultRatio: 16,
      defaultTemp: '93 °C',
      grind: 'Média-fina (sal refinado grosso)',
      totalSeconds: 180,
      steps: [
        { time: 0, duration: 45, label: 'Pré-infusão (Bloom)', waterFactor: 0.17, pouring: true, tip: 'Despeje suavemente em espiral para umedecer todo o leito e liberar o CO₂ da torra fresca.' },
        { time: 45, duration: 45, label: '1º Despejo concêntrico', waterFactor: 0.55, pouring: true, tip: 'Fluxo fino e contínuo a partir do centro até atingir 55% da água total.' },
        { time: 90, duration: 45, label: '2º Despejo suave', waterFactor: 1.0, pouring: true, tip: 'Complete o volume restante evitando lavar as paredes do filtro de papel.' },
        { time: 135, duration: 45, label: 'Drenagem final', waterFactor: 1.0, pouring: false, tip: 'Aguarde o leito plano e seque sem agitação. Sirva assim que cessar o gotejamento.' }
      ]
    },
    {
      id: 'chemex',
      name: 'Chemex',
      tagline: 'Bebida cristalina e textura de chá sedoso',
      defaultRatio: 16,
      defaultTemp: '94 °C',
      grind: 'Média-grossa',
      totalSeconds: 240,
      steps: [
        { time: 0, duration: 50, label: 'Escaldar e Bloom', waterFactor: 0.16, pouring: true, tip: 'Com o filtro triplo já escaldado, cubra os grãos devagar para despertar o aroma.' },
        { time: 50, duration: 60, label: '1º Despejo circular', waterFactor: 0.52, pouring: true, tip: 'Mantenha o nível da água constante no centro do cone.' },
        { time: 110, duration: 65, label: '2º Despejo constante', waterFactor: 1.0, pouring: true, tip: 'Finalize a água com fio estreito preservando a pureza do filtrado.' },
        { time: 175, duration: 65, label: 'Filtragem lenta', waterFactor: 1.0, pouring: false, tip: 'O papel espesso retém óleos pesados, destacando notas florais.' }
      ]
    },
    {
      id: 'prensa',
      name: 'Prensa Francesa',
      tagline: 'Corpo cheio, óleos naturais e doçura longa',
      defaultRatio: 14,
      defaultTemp: '92 °C',
      grind: 'Grossa (sal grosso)',
      totalSeconds: 240,
      steps: [
        { time: 0, duration: 30, label: 'Infusão inicial', waterFactor: 0.5, pouring: true, tip: 'Despeje metade da água e gire levemente para saturar todo o pó grosso.' },
        { time: 30, duration: 90, label: 'Despejo total', waterFactor: 1.0, pouring: true, tip: 'Complete a água, posicione a tampa sem abaixar o êmbolo e deixe descansar.' },
        { time: 120, duration: 90, label: 'Quebra da crosta', waterFactor: 1.0, pouring: false, tip: 'Quebre delicadamente a crosta superficial com duas colheres e aguarde a decantação.' },
        { time: 210, duration: 30, label: 'Pressão lenta', waterFactor: 1.0, pouring: false, tip: 'Desça o êmbolo com firmeza constante até o fundo e sirva imediatamente.' }
      ]
    },
    {
      id: 'aeropress',
      name: 'AeroPress',
      tagline: 'Versátil, intenso e extremamente doce',
      defaultRatio: 15,
      defaultTemp: '90 °C',
      grind: 'Média-fina',
      totalSeconds: 120,
      steps: [
        { time: 0, duration: 25, label: 'Saturação rápida', waterFactor: 0.35, pouring: true, tip: 'Adicione água quente em movimento contínuo para umedecer de forma uniforme.' },
        { time: 25, duration: 35, label: 'Completar e misturar', waterFactor: 1.0, pouring: true, tip: 'Preencha o cilindro, faça 3 mexidas gentis em cruz e encaixe o êmbolo.' },
        { time: 60, duration: 30, label: 'Imersão fechada', waterFactor: 1.0, pouring: false, tip: 'Deixe a infusão equilibrar acidez e doçura sob vácuo leve.' },
        { time: 90, duration: 30, label: 'Prensagem suave', waterFactor: 1.0, pouring: false, tip: 'Pressione em ritmo lento e constante por 30 segundos até ouvir o ar.' }
      ]
    },
    {
      id: 'espresso',
      name: 'Espresso',
      tagline: 'Crema aveludada e concentração de cacau',
      defaultRatio: 14,
      defaultTemp: '93 °C',
      grind: 'Fina (compactação 15 kg)',
      totalSeconds: 30,
      steps: [
        { time: 0, duration: 6, label: 'Pré-infusão', waterFactor: 0.15, pouring: true, tip: 'Baixa pressão inicial (3 bar) umedece o disco sem abrir canalizações.' },
        { time: 6, duration: 18, label: 'Extração principal', waterFactor: 0.85, pouring: true, tip: 'Fluxo contínuo de cauda de rato dourada a 9 bar de pressão.' },
        { time: 24, duration: 6, label: 'Corte de crema', waterFactor: 1.0, pouring: false, tip: 'Interrompa o fluxo ao atingir a razão ideal (1:2) para evitar amargor.' }
      ]
    }
  ];

  const CHECKS_17 = [
    'Poucas linhas de alinhamento e eixo consistente (1240px)',
    'Meta tags, OpenGraph e favicon SVG autoral completos',
    'Animações fluidas em GPU (transform, opacity, clip-path)',
    'Todos os tons e neutros derivados da mesma matiz quente',
    'Botões em uma única linha (white-space: nowrap)',
    'Gradientes suavizados nas bordas sem cortes secos',
    'Zero cortado (slashed-zero) em códigos de lote e timers',
    'Fade de grupos sobrepostos juntos (evita ruído peça a peça)',
    'Destaque ativo de filtro com espaço reservado sem pulo',
    'Semântica de cores preservada via tokens centralizados',
    'Anel de foco :focus-visible nítido em cobre para teclado',
    'Zero rolagem horizontal no mobile (overflow-x: clip)',
    'Sem peso fino em texto pequeno (mínimo 400/500)',
    'Status e urgência comunicados em palavras, não só cor',
    'Hero estruturado em min-height: 100svh',
    'Sombras tingidas em espresso (nunca cinza puro)',
    'Aspas penduradas fora do bloco de texto em citações'
  ];

  global.BrasaEGrao = global.BrasaEGrao || {};
  global.BrasaEGrao.data = {
    LOTS,
    RADAR_AXES,
    ROAST_CURVES,
    METHODS,
    CHECKS_17
  };
})(window);
