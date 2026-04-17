import api from '@/lib/api';









export const serviceRequestService = {
  async create(payload) {
    const { data } = await api.post('/service-requests', payload);
    return data.data;
  },
  async getAll(params) {
    const { data } = await api.get('/service-requests', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/service-requests/${id}`);
    return data.data;
  },
  async cancel(id, reason) {
    const { data } = await api.put(`/service-requests/${id}/cancel`, { reason });
    return data.data;
  },
  async accept(id, estimatedMinutes) {
    const { data } = await api.put(`/service-requests/${id}/accept`, { estimatedMinutes });
    return data.data;
  },
  async updateStatus(id, status) {
    const { data } = await api.put(`/service-requests/${id}/status`, { status });
    return data.data;
  }
};