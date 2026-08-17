import axiosClient from './axiosClient';

export const cvApi = {
  upload: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('cv', file);
    return axiosClient
      .post('/cv/upload', formData, { onUploadProgress })
      .then((res) => res.data);
  },
  getMine: () => axiosClient.get('/cv/mine').then((res) => res.data),
  getAnalysis: (cvId) => axiosClient.get(`/cv/${cvId}/analysis`).then((res) => res.data),
};

export const offerApi = {
  list: () => axiosClient.get('/offers').then((res) => res.data),
  getMine: () => axiosClient.get('/offers/mine').then((res) => res.data),
  create: (payload) => axiosClient.post('/offers', payload).then((res) => res.data),
  getCandidatees: (offerId) => axiosClient.get(`/offers/${offerId}/candidates`).then((res) => res.data),
  getRecommendedCandidatees: () => axiosClient.get('/offers/candidates/recommended').then((res) => res.data),
};

export const applicationApi = {
  apply: (offerId) => axiosClient.post('/applications', { offerId }).then((res) => res.data),
  getMine: () => axiosClient.get('/applications/mine').then((res) => res.data),
  getDetail: (id) => axiosClient.get(`/applications/${id}`).then((res) => res.data),
  updateStatus: (applicationId, status, extra = {}) =>
    axiosClient.patch(`/applications/${applicationId}/status`, { status, ...extra }).then((res) => res.data),
};
export const notificationApi = {
  getMine: () => axiosClient.get('/notifications').then((res) => res.data),
  markAsRead: (id) =>
    axiosClient.patch(`/notifications/${id}/read`).then((res) => res.data),
  markAllAsRead: () =>
    axiosClient.patch('/notifications/read-all').then((res) => res.data),
};

export const publicApi = {
  getStats: () =>
    axiosClient.get('/public/stats').then((res) => res.data),
};