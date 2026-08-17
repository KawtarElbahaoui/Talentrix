import axiosClient from './axiosClient';

export const schoolApi = {
  getDashboard: () => axiosClient.get('/school/dashboard').then((res) => res.data),
  getDepartments: () => axiosClient.get('/school/departments').then((res) => res.data),
  getStudents: (params) => axiosClient.get('/school/students', { params }).then((res) => res.data),
  getPartners: () => axiosClient.get('/school/partners').then((res) => res.data),
  getAnalytics: () => axiosClient.get('/school/analytics').then((res) => res.data),
};

export const schoolOnboardingApi = {
  completeRegistration: (payload) =>
    axiosClient.post('/auth/register/school-onboarding', payload).then((res) => res.data),
};
