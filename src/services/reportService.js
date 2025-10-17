// reportService.js
import api from './api';

export const reportService = {
  // Récupérer les stats du dashboard
  getDashboardStats: async () => {
    const response = await api.get('/reports/stats/');
    return response.data;
  },

  // Récupérer l'activité récente
  getRecentActivity: async (limit = 10) => {
    const response = await api.get('/reports/activity/', {
      params: { limit },
    });
    return response.data;
  },

  // Générer un rapport
  generateReport: async (reportType, startDate, endDate) => {
    const endpoint = `/reports/reports/generate_${reportType}/`;
    const response = await api.post(endpoint, {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data;
  },

  // Récupérer tous les rapports
  getAllReports: async () => {
    const response = await api.get('/reports/reports/');
    return response.data;
  },
};
