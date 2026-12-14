export const endpoints = {
  health: "/health",
  auth: {
    login: "/auth/login",
    me: "/auth/me",
    logout: "/auth/logout",
  },
  properties: {
    root: "/properties",
    bySlug: (slug: string) => `/properties/${slug}`,
  },
} as const;
