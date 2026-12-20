export const endpoints = {
  health: "/health",
  auth: {
    login: "/auth/login",
    me: "/auth/me",
    logout: "/auth/logout",
  },
  admin: {
    properties: {
      root: "/admin/properties",
      bySlug: (slug: string) => `/admin/properties/${encodeURIComponent(slug)}`,
    },
    categories: {
      root: "/admin/categories",
    },
    locations: {
      root: "/admin/locations",
    },
    amenities: {
      root: "/admin/amenities",
    },
    uploads: {
      propertyImage: "/upload/property-image",
    },
  },
  properties: {
    root: "/properties",
    filters: "/properties/filters",
    bySlug: (slug: string) => `/properties/${slug}`,
  },
} as const;
