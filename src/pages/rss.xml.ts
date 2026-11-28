import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { conteudoPorLang } from '../lib/conteudo';
import { t } from '../i18n/ui';

export async function GET(context: APIContext) {
  const itens = (await conteudoPorLang('pt')).filter((i) => !i.data.rascunho);
  return rss({
    title: 'Helder Sousa · Conteúdo',
    description: t('pt', 'site.descricao'),
    site: context.site!,
    customData: '<language>pt-BR</language>',
    items: itens.map((i) => ({
      title: i.data.titulo,
      description: i.data.resumo,
      pubDate: i.data.data,
      link: i.href,
      categories: [i.data.tipo, ...i.data.temas],
    })),
  });
}
