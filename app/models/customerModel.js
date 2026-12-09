import { apiRequest, queryString } from './apiClient';

export const customerModel = {
  getMe: (token) => apiRequest('/customer/me', { token, customer: true }),
  updateProfile: (token, payload) =>
    apiRequest('/customer/profile', { method: 'PUT', token, customer: true, body: payload }),
  getMyOrders: (token) => apiRequest('/customer/orders', { token, customer: true }),
  getDivisions: () => apiRequest('/divisions'),
  adminCreateDivision: (token, name) =>
    apiRequest('/admin/divisions', { method: 'POST', token, body: { name } }),
  adminListLegacyMappings: (token) => apiRequest('/admin/legacy-mappings', { token }),
  adminCreateLegacyMapping: (token, payload) =>
    apiRequest('/admin/legacy-mappings', { method: 'POST', token, body: payload }),
  getRecommendations: ({ day, limit = 6, token } = {}) =>
    apiRequest('/recommendations' + queryString({ day, limit }), { token, customer: Boolean(token) }),
  trackRecommendationEvent: ({ token, ...payload }) =>
    apiRequest('/recommendations/events', { method: 'POST', token, customer: Boolean(token), body: payload }),
  getAdminMlSegments: (token, filters = {}) =>
    apiRequest('/admin/ml/segments' + queryString(filters), { token }),
  getAdminMlRecommendations: (token) => apiRequest('/admin/ml/recommendations', { token })
};
