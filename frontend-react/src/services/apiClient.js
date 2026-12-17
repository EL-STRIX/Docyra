import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Module-level cache for cross-origin setups (e.g. Vercel -> Render) where document.cookie cannot read API cookies
let cachedCsrfToken = null;
let csrfFetchPromise = null;

// Helper to get cookie by name
function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

export async function getCsrfToken(forceRefresh = false) {
  if (!forceRefresh) {
    const cookieToken = getCookie('csrfToken');
    if (cookieToken) {
      cachedCsrfToken = cookieToken;
      return cookieToken;
    }
    if (cachedCsrfToken) {
      return cachedCsrfToken;
    }
  } else {
    cachedCsrfToken = null;
  }

  if (!csrfFetchPromise) {
    csrfFetchPromise = axios
      .get(`${API_BASE_URL}/auth/csrf-token`, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.csrfToken || null;
        cachedCsrfToken = token;
        return token;
      })
      .finally(() => {
        csrfFetchPromise = null;
      });
  }

  return csrfFetchPromise;
}

// Request interceptor: attach CSRF token header
apiClient.interceptors.request.use(
  async (config) => {
    const isMutating = ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase());
    if (isMutating) {
      const csrfToken = await getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRF-Token'] = csrfToken;
      }
      if (config.url?.includes('/auth/logout')) {
        cachedCsrfToken = null;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 silent refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If a CSRF token rejection occurs, clear the cached token so the next retry fetches a fresh one
    if (error.response?.status === 403) {
      cachedCsrfToken = null;
    }

    // Don't attempt refresh for auth endpoints themselves
    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/logout');

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const csrfToken = await getCsrfToken(true);

        await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            withCredentials: true,
            headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {},
          }
        );
        processQueue(null);
        return apiClient(originalRequest);
      } catch (refreshError) {
        cachedCsrfToken = null;
        processQueue(refreshError, null);
        // Clean up or trigger logout event
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('docyra:auth:unauthorized'));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
