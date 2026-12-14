export const endpoints = {
  health: "/health",
  auth: {
    session: "/auth/session",
  },
  properties: {
    root: "/properties",
    bySlug: (slug: string) => `/properties/${slug}`,
  },
} as const;
