import api from '@/lib/api';

export const providerService = {
  async getNearby(params) {
    const { data } = await api.get('/providers/nearby', { params });
    return data.data;
  },
  async getDashboard() {
    const { data } = await api.get('/providers/dashboard');
    return data.data;
  },
  async getPendingRequests(params) {
    const { data } = await api.get('/providers/pending-requests', { params });
    return data;
  },
  async updateAvailability(isAvailable, location) {
    const { data } = await api.put('/providers/availability', { isAvailable, location });
    return data.data;
  },
  async updateProfile(payload)





  {
    const { data } = await api.put('/providers/profile', payload);
    return data.data;
  }
};

export const reviewService = {
  async create(payload) {
    const { data } = await api.post('/reviews', payload);
    return data.data;
  },
  async getProviderReviews(providerId, params) {
    const { data } = await api.get(`/reviews/provider/${providerId}`, { params });
    return data;
  }
};

export const notificationService = {
  async getAll(params) {
    const { data } = await api.get('/notifications', { params });
    return data;
  },
  async markRead(id) {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data.data;
  },
  async markAllRead() {
    await api.put('/notifications/read-all');
  },
  async deleteOne(id) {
    await api.delete(`/notifications/${id}`);
  }
};

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  async getUsers(params) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async getRequests(params) {
    const { data } = await api.get('/admin/requests', { params });
    return data;
  },
  async toggleUserStatus(userId) {
    const { data } = await api.put(`/admin/users/${userId}/toggle-status`);
    return data.data;
  }
};