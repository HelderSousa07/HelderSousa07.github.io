import type { APIContext } from 'astro';
import { conteudoPorLang } from '../lib/conteudo';
import { projetosPorLang } from '../lib/projetos';
import { rota, t } from '../i18n/ui';

// Resumo do site em Markdown para assistentes de IA (formato llmstxt.org).
export async function GET({ site }: APIContext) {
  const url = (caminho: string) => new URL(caminho, site).href;
  const projetos = (await projetosPorLang('pt')).filter((p) => !p.data.rascunho);
  const conteudo = (await conteudoPorLang('pt')).filter((i) => !i.data.rascunho);
  const linhas = [
    '# Helder Sousa',
    '',
    `> ${t('pt', 'site.descricao')} Site em português, com a parte de carreira também em inglês (${url('/en/')}).`,
    '',
    ...(projetos.length ? ['## Projetos'] : []),
    ...projetos.map((p) => `- [${p.data.titulo}](${url(rota('pt', 'projetos', p.slug))}): ${p.data.resumo}`),
    '',
    ...(conteudo.length ? ['## Conteúdo'] : []),
    ...conteudo.map((i) => `- [${i.data.titulo}](${url(i.href)}): ${i.data.resumo}`),
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
