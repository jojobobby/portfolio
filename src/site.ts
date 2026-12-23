// Everything about the person in one place, so pages never disagree.
export const SITE = {
  name: 'Rapheal Robinson',
  title: 'Site Reliability Engineer & Game Developer',
  description:
    'Rapheal Robinson: site reliability engineer, software engineer and game developer in the Chicago area, Illinois. I build and run multiplayer game servers in C#/.NET, and the Kubernetes clusters behind them.',
  region: 'IL',
  email: 'raphealsmall@gmail.com',
  github: 'https://github.com/jojobobby',
  linkedin: 'https://www.linkedin.com/in/rapheal-robinson-598743167',
  youtube: 'https://www.youtube.com/@RalphOfc',
  location: 'Chicago area, open to relocation',
};

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/#studio', label: 'Studio Projects' },
  { href: '/#professional', label: 'Professional' },
  { href: '/videos', label: 'Videos' },
  { href: '/writing', label: 'Blog & Chat' },
  { href: '/about', label: 'About & Résumé' },
];

// schema.org Person, shared by the home, About and Résumé pages (JSON-LD).
export const PERSON = {
  '@type': 'Person',
  '@id': 'https://rrobinson.me/#person',
  name: SITE.name,
  url: 'https://rrobinson.me/',
  image: 'https://rrobinson.me/og.png',
  jobTitle: 'Site Reliability Engineer and Software Engineer',
  description: SITE.description,
  email: `mailto:${SITE.email}`,
  address: { '@type': 'PostalAddress', addressRegion: 'IL', addressCountry: 'US' },
  knowsAbout: [
    'Site reliability engineering', 'DevOps', 'Kubernetes', 'Argo CD', 'Helm', 'Terraform',
    'GitHub Actions', 'Prometheus', 'Grafana', 'C#', '.NET', 'ASP.NET Core', 'PostgreSQL',
  ],
  sameAs: [SITE.github, SITE.linkedin, SITE.youtube],
};
