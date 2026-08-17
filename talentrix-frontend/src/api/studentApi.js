import axiosClient from './axiosClient';

export const studentApi = {
  getDashboard: () => axiosClient.get('/student/dashboard').then((res) => res.data),
  getProfile: () => axiosClient.get('/student/profile').then((res) => res.data),
  updateProfile: (payload) => axiosClient.patch('/student/profile', payload).then((res) => res.data),
  updatePreferences: (payload) => axiosClient.patch('/student/preferences', payload).then((res) => res.data),
  getMatchingCompanies: () => axiosClient.get('/student/matching-companies').then((res) => res.data),
  followCompanies: (companyIds) => axiosClient.post('/student/follow-companies', { companyIds }).then((res) => res.data),
  updatePassword: (payload) => axiosClient.patch('/student/settings/password', payload).then((res) => res.data),
  deleteAccount: () => axiosClient.delete('/student/account').then((res) => res.data),
};

export const studentOffersApi = {
  getRecommended: () => axiosClient.get('/offers/recommended').then((res) => res.data),
  getDetail: (id) => axiosClient.get(`/offers/${id}`).then((res) => res.data),
  save: (id) => axiosClient.post(`/offers/${id}/save`).then((res) => res.data),
  unsave: (id) => axiosClient.delete(`/offers/${id}/save`).then((res) => res.data),
};

export const assistantApi = {
  chat: (messages, quickAction) =>
    axiosClient.post('/assistant/chat', { messages, quickAction }).then((res) => res.data),
};

/**
 * Inscription studente en une requête (fin de l'onboarding) :
 * email, password, firstName, lastName, filiere, level, preferences,
 * companies suivies, et CV (optionnel) dans un seul multipart/form-data.
 */
export const onboardingApi = {
  completeRegistration: (payload) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, value);
    });
    return axiosClient
      .post('/auth/register/student-onboarding', formData)
      .then((res) => res.data);
  },
};
