import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const site = 'https://rrobinson.me';

export default defineConfig({
  site,
  integrations: [
    mdx(),
    sitemap({
      // The résumé PDFs are files, not pages, so list them by hand.
      customPages: [
        `${site}/resume/rapheal-robinson-resume-devops-site-reliability-engineer.pdf`,
        `${site}/resume/rapheal-robinson-resume-software-engineer-csharp-dotnet.pdf`,
      ],
      // Match the canonical URLs and internal links: no trailing slash.
      serialize(item) {
        const u = new URL(item.url);
        if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, '');
        item.url = u.toString();
        return item;
      },
    }),
  ],
  // Plain static files: the container just serves dist/ with nginx.
  output: 'static',
  trailingSlash: 'ignore',
});
