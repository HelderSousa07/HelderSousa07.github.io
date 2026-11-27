import { getCollection, type CollectionEntry } from 'astro:content';
import { rota, type Lang } from '../i18n/ui';

export type Item = CollectionEntry<'conteudo'> & { slug: string; href: string };
export type Tipo = CollectionEntry<'conteudo'>['data']['tipo'];
export const TIPOS: Tipo[] = ['artigo', 'guia', 'prompt', 'reel'];

/** Itens em PT, mais recentes primeiro. Na EN, o link vai para a versão EN quando existe. */
export async function conteudoPorLang(lang: Lang): Promise<Item[]> {
  const todos = await getCollection('conteudo');
  const ids = new Set(todos.map((c) => c.id));
  return todos
    .filter((c) => !c.id.startsWith('en/'))
    .map((c) => {
      const temEn = lang === 'en' && ids.has(`en/${c.id}`);
      return { ...c, slug: c.id, href: rota(temEn ? 'en' : 'pt', 'conteudo', c.id) };
    })
    .sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export const temasDe = (itens: Item[]) => [...new Set(itens.flatMap((i) => i.data.temas))].sort();

/** Texto da coluna da direita: "8 min", "▶ 0:58"; prompts usam o botão Copiar. */
export const acaoDe = (i: Item) => (i.data.tipo === 'reel' ? `▶ ${i.data.duracao}` : (i.data.leitura ?? ''));
