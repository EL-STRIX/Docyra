/**
 * Resolves the Docyra Operations Portal login URL for non-patient staff roles.
 * Avoids hardcoding localhost in production builds.
 */
export function getOperationsPortalUrl() {
  if (import.meta.env.VITE_PORTAL_URL) {
    return import.meta.env.VITE_PORTAL_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:4200/login';
  }
  return 'https://docyra-portal.vercel.app/login';
}

export default getOperationsPortalUrl;
