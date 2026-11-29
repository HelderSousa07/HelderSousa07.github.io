export type Lang = 'pt' | 'en';
export type Pagina = 'home' | 'projetos' | 'conteudo' | 'estudos';

export const ui = {
  pt: {
    'nav.sobre': 'Sobre',
    'nav.projetos': 'Projetos',
    'nav.conteudo': 'Conteúdo',
    'nav.idioma': 'Idioma',
    'nav.principal': 'Principal',
    'nav.pular': 'Pular para o conteúdo',
    'site.descricao': 'QA Lead em Manaus testando IA e usando IA para testar software.',
  },
  en: {
    'nav.sobre': 'About',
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

export function rota(lang: Lang, pagina: Pagina, slug?: string): string {
  const base = caminhos[lang][pagina];
  return slug ? `${base}${slug}/` : base;
}
