import axiosClient from './axiosClient';

export function oauthUrl(provider, role, data = null) {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
  const encoded = data ? btoa(unescape(encodeURIComponent(JSON.stringify(data)))) : '';
  const params = new URLSearchParams();
  if (role) params.set('role', role);
  if (encoded) params.set('data', encoded);
  return `${base}/auth/oauth/${provider}/start?${params.toString()}`;
}

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((res) => res.data),
  login: (email, password) => axiosClient.post('/auth/login', { email, password }).then((res) => res.data),
  logout: () => axiosClient.post('/auth/logout').then((res) => res.data),
  me: () => axiosClient.get('/auth/me').then((res) => res.data),
};
