import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token from store on every request
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('autodash-auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.accessToken;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Silently ignore storage errors
    }
  }
  return config;
});

// Auto-refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const stored = localStorage.getItem('autodash-auth');
        if (stored) {
          const { state } = JSON.parse(stored);
          if (state?.refreshToken) {
            const res = await axios.post(
              `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
              { refreshToken: state.refreshToken },
            );
            // Update stored token
            const parsed = JSON.parse(localStorage.getItem('autodash-auth') || '{}');
            parsed.state.accessToken = res.data.accessToken;
            parsed.state.refreshToken = res.data.refreshToken;
            localStorage.setItem('autodash-auth', JSON.stringify(parsed));
            original.headers.Authorization = `Bearer ${res.data.accessToken}`;
            return apiClient(original);
          }
        }
      } catch {
        // Refresh failed — let the 401 propagate
      }
    }
    return Promise.reject(error);
  },
);
