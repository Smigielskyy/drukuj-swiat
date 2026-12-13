/**
 * Content collections (Astro Content Layer).
 *
 * `projects` – the portfolio (/realizacje/). One folder per project in
 * src/content/projects/<slug>/ with a `project.json` and the project's
 * photographs. Photos are byte-identical copies of the files supplied by
 * DrukujŚwiat (checked against `sha256` in tests/portfolio.test.ts); all
 * resizing, cropping and format conversion happens on derived web copies
 * at build time.
 *
 * Only real project photos belong here – never concept images
 * (docs/image-guidelines.md).
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Facts about a project. `null` means UNKNOWN: not confirmed by DrukujŚwiat,
 * so never displayed. Fill a value in only after the owner confirms it.
 */
const facts = z.object({
  client: z.string().nullable(),
  location: z.string().nullable(),
  date: z.string().nullable(),
  dimensions: z.string().nullable(),
  projectType: z.string().nullable(),
});

const projects = defineCollection({
  loader: glob({
    pattern: '*/project.json',
    base: './src/content/projects',
    // The folder name is the project slug: "szkic-nadrzecznej-starowki/project.json" → "szkic-nadrzecznej-starowki".
    generateId: ({ entry }) => entry.replace(/\/project\.json$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      /** Neutral working title, describing only what is visible. */
      title: z.string().min(3).max(60),
      /** Position in the /realizacje/ mosaic (1 = first). */
      order: z.number().int().positive(),
      /** A dedicated page /realizacje/<slug>/ – only for confirmed multi-photo projects. */
      detailPage: z.boolean(),
      facts,
      /** Internal notes for the site owner. Never rendered. */
      internalNotes: z.array(z.string()).default([]),
      photos: z
        .array(
          z.object({
            src: image(),
            /** Name of the file as supplied by DrukujŚwiat (traceability). */
            sourceFile: z.string(),
            /** SHA-256 of the supplied file; the copy in the repo must match it. */
            sha256: z.string().regex(/^[0-9a-f]{64}$/),
            alt: z.string().min(30).max(200),
            /** Photo taken while printing: labelled "W trakcie druku", never described as finished. */
            inProgress: z.boolean(),
            thumbnail: z.object({
              /** portrait: 4:5 white mat; wide: mat in the photo's own proportions. */
              frame: z.enum(['portrait', 'wide']),
              /** cover: centred crop of a derived copy; contain: whole photo inside the mat. */
              fit: z.enum(['cover', 'contain']),
            }),
          }),
        )
        .min(1),
    }),
});

export const collections = { projects };
