import axiosClient from './axiosClient';

export const companyApi = {
  getDashboard: () => axiosClient.get('/company/dashboard').then((res) => res.data),
  getAnalytics: () => axiosClient.get('/company/analytics').then((res) => res.data),
  getSettings: () => axiosClient.get('/company/settings').then((res) => res.data),
  updateInfo: (payload) => axiosClient.patch('/company/settings', payload).then((res) => res.data),
  updatePassword: (payload) => axiosClient.patch('/company/settings/password', payload).then((res) => res.data),
};

export const interviewApi = {
  schedule: (payload) => axiosClient.post('/interviews', payload).then((res) => res.data),
  getMine: () => axiosClient.get('/interviews/mine').then((res) => res.data),
  cancel: (id) => axiosClient.patch(`/interviews/${id}/cancel`).then((res) => res.data),
};
