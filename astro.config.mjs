// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { globSync, readFileSync } from 'node:fs';

// URLs das páginas com `rascunho: true`, para ficarem fora do sitemap.
const site = 'https://heldersousa07.github.io';
/** @type {Record<string, Record<string, string>>} */
const prefixo = { projetos: { pt: '/projetos/', en: '/en/projects/' }, conteudo: { pt: '/conteudo/', en: '/en/content/' } };
const rascunhos = new Set(
  globSync('src/content/{projetos,conteudo}/**/*.{md,mdx}')
    .filter((f) => /^rascunho:\s*true\s*$/m.test(readFileSync(f, 'utf8').split(/^---\s*$/m)[1] ?? ''))
    .map((f) => {
      const [, colecao, ...resto] = f.replace(/\.mdx?$/, '').split(/[\\/]/).slice(1);
      const lang = resto.length > 1 ? resto[0] : 'pt';
      return `${site}${prefixo[colecao][lang]}${resto.at(-1)}/`;
    }),
);

export default defineConfig({
  site,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    mdx(),
    sitemap({ filter: (pagina) => !rascunhos.has(pagina), i18n: { defaultLocale: 'pt', locales: { pt: 'pt-BR', en: 'en' } } }),
  ],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Bricolage Grotesque',
      cssVariable: '--fonte-texto',
      weights: ['300 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--fonte-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
