import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { loadBlogFrontmatter } from './scripts/lib/blog-frontmatter.mjs';

const site = 'https://tahins.me';
const posts = await loadBlogFrontmatter(
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'src/content/blog'),
);
const unlistedSitemapUrls = new Set(
  posts.filter((post) => post.unlisted).map((post) => `${site}/blog/${post.slug}/`),
);

export default defineConfig({
  site,
  trailingSlash: 'always',
  // Keep v5/v6 HTML-aware spacing so inline layout (nav, bylines) does not
  // collapse under Astro 7's default JSX whitespace rules.
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !unlistedSitemapUrls.has(page),
    }),
  ],
  // CTO-approved. Hosted images only; Unsplash stays a hotlink.
  // Local WebP is q82 / effort 6 and never upscaled (see src/image-service.mjs).
  image: {
    service: {
      entrypoint: './src/image-service.mjs',
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
