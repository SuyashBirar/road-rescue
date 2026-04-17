import api from '@/lib/api';







export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  async refreshToken(refreshToken) {
    const { data } = await api.post('/auth/refresh', { refreshToken });
    return data.data;
  },
  async logout() {
    await api.post('/auth/logout');
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  }
};