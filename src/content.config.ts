import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// O nome do arquivo é o slug. O mesmo nome em pt/ e en/ liga as duas versões.
const projetos = defineCollection({
  loader: glob({ pattern: '{pt,en}/*.md', base: './src/content/projetos' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string(),
    status: z.enum(['publicado', 'em-construcao']),
    categoria: z.enum(['caso-real', 'laboratorio']),
    // Frente (GLOSSARY.md): todo Projeto pertence a uma
    frente: z.enum(['ia-no-qa', 'testar-ia']),
    // o número do cartão na home; passou = verde, reprovou = vermelho
    resultado: z.object({ valor: z.string(), legenda: z.string(), passou: z.boolean() }).optional(),
    metricas: z.array(z.object({ valor: z.string(), legenda: z.string() })).default([]),
    stack: z.array(z.string()),
    links: z
      .object({ repo: z.url().optional(), video: z.union([z.url(), z.string().regex(/^\/.+\.mp4$/)]).optional(), linkedin: z.url().optional() })
      .default({}),
    ordem: z.number(),
    rascunho: z.boolean().default(false),
  }),
});

const conteudo = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/conteudo' }),
  schema: ({ image }) =>
    z
      .object({
        tipo: z.enum(['artigo', 'guia', 'prompt', 'reel']),
        titulo: z.string(),
        resumo: z.string(),
        temas: z.array(z.string()).min(1),
        data: z.coerce.date(),
        leitura: z.string().optional(),
        duracao: z.string().optional(),
        idioma: z.enum(['pt', 'en']).default('pt'),
        instagram: z.url().optional(),
        capa: image().optional(),
        rascunho: z.boolean().default(false),
      })
      .refine((c) => c.tipo !== 'reel' || (c.instagram && c.capa && c.duracao), {
        message: 'reel precisa de instagram, capa e duracao',
      }),
});

const textoPtEn = z.object({ pt: z.string(), en: z.string() });

const experiencia = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experiencia' }),
  schema: z.object({
    empresa: z.union([z.string(), textoPtEn]),
    cargo: textoPtEn,
    inicio: z.string(),
    fim: z.string().optional(),
    bullets: z.object({ pt: z.array(z.string()), en: z.array(z.string()) }),
    ordem: z.number(),
  }),
});

// Página viva de Estudos: um arquivo por língua (pt.md, en.md).
const estudos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/estudos' }),
  schema: z.object({ titulo: z.string(), resumo: z.string(), atualizado: z.coerce.date(), agora: z.array(z.string()) }),
});

export const collections = { projetos, conteudo, experiencia, estudos };
