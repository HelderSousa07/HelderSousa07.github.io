import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

export type Projeto = CollectionEntry<'projetos'> & { slug: string };

const slugDe = (id: string) => id.split('/')[1]!;

/** A versão na língua pedida quando existe; senão a PT. Ordenados por `ordem`. */
export async function projetosPorLang(lang: Lang): Promise<Projeto[]> {
  const todos = await getCollection('projetos');
  const pt = todos.filter((p) => p.id.startsWith('pt/'));
  return pt
    .map((p) => {
      const slug = slugDe(p.id);
      const traduzido = lang === 'en' ? todos.find((e) => e.id === `en/${slug}`) : undefined;
      return { ...(traduzido ?? p), slug };
    })
    .sort((a, b) => a.data.ordem - b.data.ordem);
}
