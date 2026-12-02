/**
 * Conteúdo editável do site. Troque placeholders, links e caminhos de imagem aqui.
 * `dateTimeIso` alimenta a contagem regressiva (horário local, sem fuso).
 * Fotos: `public/images/fotos/capa` e `public/images/fotos/dress-code`.
 * Elementos gráficos: `public/images/elementos`.
 * No site, o caminho público começa em `/images/...` (ex.: `/images/fotos/capa/capa.jpg`).
 */

export type ImageAsset = {
  src: string;
  alt: string;
};

export type NavItem = {
  id: string;
  href: string;
  label: string;
};

export type WeddingPlace = {
  id: string;
  label: string;
  icon: 'church' | 'cheers' | 'pin';
  when: string;
  name: string;
  address: string;
  mapUrl?: string;
};

export type HotelStay = {
  id: string;
  name: string;
  address: string;
  mapUrl: string;
  note: string;
};

export type GiftItem = {
  id: string;
  name: string;
  priceCents?: number;
  description?: string;
  link?: string;
  image?: ImageAsset;
};

export type WeddingContent = {
  monogram: string;
  groom: string;
  bride: string;
  siteTitle: string;
  primaryColor: string;
  phrase: string;
  heroImage: string;
  heroImageAlt: string;
  logoUrl: string;
  giftsFlowerUrl: string;
  albumFlowerUrl: string;
  dateLabel: string;
  dateTimeIso: string;
  places: readonly WeddingPlace[];
  navigation: readonly NavItem[];
  hero: {
    eyebrow: string;
    continueLabel: string;
    countdownFinished: string;
    envelope: string;
    envelopeMobile: string;
  };
  wedding: {
    quote: string;
    quoteAuthor: string;
    eyebrow: string;
    title: string;
    lede: string;
    mapsLabel: string;
    visitorsButton: string;
    visitorsTitle: string;
    visitorsLede: string;
    visitorsMapsLabel: string;
    visitorsClose: string;
    hotels: readonly HotelStay[];
  };
  dressCode: {
    eyebrow: string;
    name: string;
    description: readonly string[];
    art: string;
    artAlign: 'left' | 'center' | 'right';
    referencesTitle: string;
    references: readonly ImageAsset[];
  };
  gifts: {
    eyebrow: string;
    title: string;
    text: string;
    button: string;
    giveLabel: string;
    url: string;
    claimTitle: string;
    claimLede: string;
    claimFirstName: string;
    claimLastName: string;
    claimConfirm: string;
    claimCancel: string;
    claimMissing: string;
    claimTaken: string;
    claimError: string;
    items: readonly GiftItem[];
  };
  rsvp: {
    eyebrow: string;
    title: string;
    lede: string;
    nameLabel: string;
    lastNameLabel: string;
    namePlaceholder: string;
    lastNamePlaceholder: string;
    presenceLabel: string;
    presenceYes: string;
    presenceNo: string;
    notesLabel: string;
    notesPlaceholder: string;
    submit: string;
    submitting: string;
    another: string;
    successYes: string;
    successNo: string;
    errors: {
      name: string;
      lastName: string;
      presence: string;
      notFound: string;
      submit: string;
    };
  };
  album: {
    eyebrow: string;
    title: string;
    text: string;
    share: string;
    empty: string;
    remove: string;
    lightbox: string;
    previous: string;
    next: string;
    close: string;
    unreadable: string;
    art: string;
  };
  closing: {
    line1: string;
    line2: string;
    art: string;
    artDesktop: string;
  };
};

export const envelopeArt = {
  mobile: { src: '/images/elementos/convite-mobile.webp', width: 786, height: 994 },
  desktop: { src: '/images/elementos/convite.svg', width: 1512, height: 778 },
} as const;

export const wedding: WeddingContent = {
  monogram: 'G & J',
  groom: 'João Gabriel',
  bride: 'Geísa Vitória',
  siteTitle: 'Geísa & João Gabriel',
  primaryColor: '#02345b',
  phrase: 'Um dia inteiro para dizer sim ao que escolhemos juntos.',
  heroImage: '/images/fotos/capa/bg-foto-principal.png',
  heroImageAlt: 'Foto principal do casal',
  logoUrl: '/images/elementos/logo-principal.svg',
  giftsFlowerUrl: '/images/elementos/flor1.svg',
  albumFlowerUrl: '/images/elementos/flor1.svg',
  dateLabel: '20 de maio de 2028',
  dateTimeIso: '2028-05-20T16:00:00',
  places: [
    {
      id: 'cerimonia',
      label: 'Cerimônia',
      icon: 'church',
      when: 'às 16h',
      name: 'Igreja Matriz Nossa Senhora da Conceição',
      address: 'Centro, Itaberá - SP, 18440-000',
    },
    {
      id: 'recepcao',
      label: 'Recepção',
      icon: 'cheers',
      when: 'Logo após a cerimônia',
      name: 'Salão de Festas Rancho das Pedras',
      address: 'Itaberá - SP, Rodovia Eduardo Saigh, SP-249, KM 114',
    },
  ],
  navigation: [
    { id: 'inicio', href: '#inicio', label: 'Início' },
    { id: 'casamento', href: '#casamento', label: 'O Casamento' },
    { id: 'dress-code', href: '#dress-code', label: 'O que vestir' },
    { id: 'presentes', href: '#presentes', label: 'Presentes' },
    { id: 'rsvp', href: '#rsvp', label: 'Presença' },
    { id: 'album', href: '#album', label: 'Álbum' },
  ],
  hero: {
    eyebrow: 'Nosso casamento',
    continueLabel: 'Role para saber mais',
    countdownFinished: 'O grande dia chegou.',
    envelope: envelopeArt.desktop.src,
    envelopeMobile: envelopeArt.mobile.src,
  },
  wedding: {
    quote:
      'Entre todas as coisas deste mundo, o amor fez de nós um só coração. — Santo Agostinho',
    quoteAuthor: 'Santo Agostinho',
    eyebrow: 'Celebração',
    title: 'O casamento',
    lede: 'Tudo o que você precisa para chegar com calma e celebrar conosco.',
    mapsLabel: 'Como chegar',
    visitorsButton: 'Para quem vem de fora',
    visitorsTitle: 'Hospedagem',
    visitorsLede:
      'Se você vem de outra cidade, reunimos algumas opções perto de Itaberá para facilitar sua estadia.',
    visitorsMapsLabel: 'Ver no mapa',
    visitorsClose: 'Fechar',
    hotels: [
      {
        id: 'hotel-rancho-das-pedras',
        name: 'Rancho das Pedras',
        address: 'Rodovia Eduardo Saigh, SP-249, KM 114 - Ribeirão Bonito, Itaberá - SP, 18440-000',
        mapUrl: 'https://maps.app.goo.gl/o1GabJuC1YNc2C2s9',
        note: 'Ao lado da festa',
      },
      {
        id: 'hotel-rancho-xv',
        name: 'Rancho XV',
        address: 'Itaberá, Itapeva - SP, 18440-000',
        mapUrl: 'https://maps.app.goo.gl/MeXukNb7RyYCNLTQ8',
        note: '17 min do local da festa',
      },
      {
        id: 'hotel-sophita',
        name: 'Sophita Business Hotel',
        address: 'R. Cel. José Pedro de Lima, 17 - Centro, Itaberá - SP, 18440-000',
        mapUrl: 'https://maps.app.goo.gl/UU6Uobrry5nwoDZZA',
        note: '5 min da festa',
      },
    ],
  },
  dressCode: {
    eyebrow: 'traje - como se vestir',
    name: 'Confortável e bonito',
    description: [
      'Não teremos traje obrigatório. Queremos que você se sinta confortável, bonito(a) e à vontade para aproveitar cada momento desse dia com a gente.',
      'Escolha um look que tenha a sua cara e venha celebrar! 🤍',
    ],
    art: '/images/elementos/simba3.png',
    artAlign: 'right',
    referencesTitle: 'Referências',
    references: [],
  },
  gifts: {
    eyebrow: 'Carinho',
    title: 'Lista de presentes',
    text: 'Sua presença já enche este dia de significado. Se quiser nos presentear, deixamos uma lista preparada com carinho.',
    button: 'Ver lista de presentes',
    giveLabel: 'Presentear',
    url: '',
    claimTitle: 'Quem está presentando?',
    claimLede: 'Informe seu nome para reservar este presente. Depois disso, ele sai da lista.',
    claimFirstName: 'Nome',
    claimLastName: 'Sobrenome',
    claimConfirm: 'Confirmar presente',
    claimCancel: 'Cancelar',
    claimMissing: 'Informe o nome e o sobrenome.',
    claimTaken: 'Este presente já foi escolhido por outra pessoa.',
    claimError: 'Não foi possível reservar agora. Tente de novo em instantes.',
    items: [
      { id: 'tacas', name: 'Jogo de taças', priceCents: 18900 },
      { id: 'jantar', name: 'Jogo de jantar', priceCents: 25900 },
      { id: 'cama', name: 'Jogo de cama', priceCents: 34900 },
      { id: 'toalhas', name: 'Jogo de toalhas', priceCents: 15900 },
      { id: 'cafeteira', name: 'Cafeteira', priceCents: 42900 },
      { id: 'panelas', name: 'Jogo de panelas', priceCents: 38900 },
      { id: 'mala', name: 'Mala de viagem', priceCents: 59900 },
      { id: 'quadro', name: 'Quadro da casa', priceCents: 21900 },
    ],
  },
  rsvp: {
    eyebrow: 'Presença',
    title: 'Confirme sua presença',
    lede: 'Sua resposta nos ajuda a cuidar de cada detalhe deste dia.',
    nameLabel: 'Nome',
    lastNameLabel: 'Sobrenome',
    namePlaceholder: 'Seu nome',
    lastNamePlaceholder: 'Seu sobrenome',
    presenceLabel: 'Confirmação de presença',
    presenceYes: 'Sim, confirmo',
    presenceNo: 'Não poderei ir',
    notesLabel: 'Observações',
    notesPlaceholder: 'Algo que devamos saber?',
    submit: 'Confirmar presença',
    submitting: 'Enviando…',
    another: 'Confirmar outra pessoa',
    successYes: 'Obrigado por confirmar. Será um dia ainda mais especial com você.',
    successNo: 'Obrigado por avisar. Você continua fazendo parte da nossa história.',
    errors: {
      name: 'Informe o nome.',
      lastName: 'Informe o sobrenome.',
      presence: 'Confirme se poderá comparecer.',
      notFound: 'Não encontramos esse nome. Confira se o nome e o sobrenome foram escritos corretamente.',
      submit: 'Não foi possível enviar agora. Tente de novo em instantes.',
    },
  },
  album: {
    eyebrow: 'Memórias',
    title: 'Álbum do nosso dia',
    text: 'Compartilhe suas fotos e faça parte das memórias desse dia tão especial.',
    share: 'Compartilhar uma foto',
    empty: 'Quando as primeiras fotos forem compartilhadas, elas aparecem aqui.',
    remove: 'Remover foto',
    lightbox: 'Foto ampliada',
    previous: 'Foto anterior',
    next: 'Próxima foto',
    close: 'Fechar foto',
    unreadable: 'Não foi possível exibir esta foto.',
    art: '/images/elementos/simba2.webp',
  },
  closing: {
    line1:
      'Que bom poder\nviver esse momento\nao lado de quem amamos.\nObrigado por\nfazerem parte dele.',
    line2: 'Estamos muito felizes em compartilhar esse momento com as pessoas que fazem parte da nossa história.',
    art: '/images/elementos/recado.svg',
    artDesktop: '/images/elementos/recado-web.svg',
  },
};

export const sectionIds = wedding.navigation.map((item) => item.id);
