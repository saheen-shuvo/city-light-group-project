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
    reviews: {
      root: "/admin/reviews",
      byId: (id: string) => `/admin/reviews/${encodeURIComponent(id)}`,
    },
    constructionStatus: {
      root: "/admin/construction-status",
      options: "/admin/construction-status/options",
      byId: (id: string) =>
        `/admin/construction-status/${encodeURIComponent(id)}`,
    },
    landInquiries: {
      root: "/admin/land-inquiries",
      byId: (id: string) =>
        `/admin/land-inquiries/${encodeURIComponent(id)}`,
      status: (id: string) =>
        `/admin/land-inquiries/${encodeURIComponent(id)}/status`,
    },
    propertyInquiries: {
      root: "/admin/property-inquiries",
      status: (id: string) =>
        `/admin/property-inquiries/${encodeURIComponent(id)}/status`,
    },
    uploads: {
      propertyImage: "/upload/property-image",
      propertyBrochure: "/upload/property-brochure",
      reviewImage: "/upload/review-image",
    },
  },
  properties: {
    root: "/properties",
    filters: "/properties/filters",
    bySlug: (slug: string) => `/properties/${slug}`,
  },
  constructionStatus: {
    root: "/construction-status",
    bySlug: (slug: string) =>
      `/construction-status/${encodeURIComponent(slug)}`,
  },
  reviews: {
    root: "/reviews",
  },
  landInquiries: {
    root: "/land-inquiries",
  },
  propertyInquiries: {
    root: "/property-inquiries",
  },
  chat: {
    ask: "/chat",
  },
} as const;
