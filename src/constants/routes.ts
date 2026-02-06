export const ROUTES = {
  HOME: '/',
  PLAYER: '/player/:slug',
  getPlayerRoute: (slug: string) => `/player/${slug}`,
} as const;
