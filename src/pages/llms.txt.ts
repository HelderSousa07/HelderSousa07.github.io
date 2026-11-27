import type { APIContext } from 'astro';
import { conteudoPorLang } from '../lib/conteudo';
import { projetosPorLang } from '../lib/projetos';
import { rota, t } from '../i18n/ui';

// Resumo do site em Markdown para assistentes de IA (formato llmstxt.org).
export async function GET({ site }: APIContext) {
  const url = (caminho: string) => new URL(caminho, site).href;
  const projetos = await projetosPorLang('pt');
  const conteudo = await conteudoPorLang('pt');
  const linhas = [
    '# Helder Sousa',
    '',
    `> ${t('pt', 'site.descricao')} Site em português, com a parte de carreira também em inglês (${url('/en/')}).`,
    '',
    '## Projetos',
    ...projetos.map((p) => `- [${p.data.titulo}](${url(rota('pt', 'projetos', p.slug))}): ${p.data.resumo}`),
    '',
    '## Conteúdo',
    ...conteudo.map((i) => `- [${i.data.titulo}](${url(i.href)}): ${i.data.resumo}`),
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
