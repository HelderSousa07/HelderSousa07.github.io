export type Lang = 'pt' | 'en';
export type Pagina = 'home' | 'projetos' | 'conteudo' | 'estudos';

export const ui = {
  pt: {
    'nav.prova': 'A prova',
    'nav.casos': 'Casos',
    'nav.comece': 'Comece aqui',
    'nav.estudos': 'Estudos',
    'nav.cv': 'Baixar CV',
    'nav.projetos': 'Projetos',
    'nav.conteudo': 'Conteúdo',
    'nav.idioma': 'Idioma',
    'nav.principal': 'Principal',
    'nav.pular': 'Pular para o conteúdo',
    'site.descricao': 'QA Lead em Manaus testando IA e usando IA para testar software.',
  },
  en: {
    'nav.prova': 'Proof',
    'nav.casos': 'Cases',
    'nav.comece': 'Start here',
    'nav.estudos': 'Studies',
    'nav.cv': 'Download CV',
    'nav.projetos': 'Projects',
    'nav.conteudo': 'Content',
    'nav.idioma': 'Language',
    'nav.principal': 'Main',
    'nav.pular': 'Skip to content',
    'site.descricao': 'QA Lead in Manaus, Brazil, testing AI and using AI to test software.',
  },
} as const;

export type Chave = keyof typeof ui.pt;

export function t(lang: Lang, chave: Chave): string {
  return ui[lang][chave];
}

const caminhos: Record<Lang, Record<Pagina, string>> = {
  pt: { home: '/', projetos: '/projetos/', conteudo: '/conteudo/', estudos: '/estudos/' },
  en: { home: '/en/', projetos: '/en/projects/', conteudo: '/en/content/', estudos: '/en/studies/' },
};

/** Âncoras das seções da home, por língua. */
export const ancoras = {
  pt: { prova: 'prova', casos: 'casos', comece: 'comece', conteudo: 'conteudo', estudos: 'estudos', contato: 'contato' },
  en: { prova: 'proof', casos: 'cases', comece: 'start', conteudo: 'content', estudos: 'studies', contato: 'contact' },
} as const;

export function rota(lang: Lang, pagina: Pagina, slug?: string): string {
  const base = caminhos[lang][pagina];
  return slug ? `${base}${slug}/` : base;
}
