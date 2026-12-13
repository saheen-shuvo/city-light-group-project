export const endpoints = {
  health: "/health",
  auth: {
    session: "/auth/session",
  },
  properties: {
    root: "/properties",
    byId: (id: string) => `/properties/${id}`,
  },
} as const;
