// Production API by default (GitHub Actions builds and deploys with this).
// For a local backend, put NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 in .env.local (git-ignored).
export const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://core.reluxelectric.com";
export const SITE_URL = "https://reluxelectric.com";
