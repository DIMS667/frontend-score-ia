// reportService.js - CORRIGÉ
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

  // CORRIGÉ : Générer les rapports avec les bons endpoints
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

  // NOUVEAU : Récupérer les données pour graphiques
  getPortfolioData: async (startDate, endDate) => {
    const response = await api.post('/reports/reports/generate_portfolio/', {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data.data; // Retourner les données du rapport
  },

  getPerformanceData: async (startDate, endDate) => {
    const response = await api.post('/reports/reports/generate_performance/', {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data.data;
  },

  getRiskData: async (startDate, endDate) => {
    const response = await api.post('/reports/reports/generate_risk/', {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data.data;
  },

  getComplianceData: async (startDate, endDate) => {
    const response = await api.post('/reports/reports/generate_compliance/', {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data.data;
  },
};