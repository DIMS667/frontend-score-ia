import api from './api';

const scoringService = {
  // Récupérer tous les scores
  getAllScores: async (params = {}) => {
    const response = await api.get('/scoring/scores/', { params });
    return response.data;
  },

  // Récupérer le score d'une demande
  getScoreByDemandId: async (demandId) => {
    const response = await api.get('/scoring/scores/', {
      params: { demand_id: demandId },
    });
    return response.data.results?.[0] || null;
  },

  // Calculer le score pour une demande
  calculateScore: async (demandId) => {
    const response = await api.post('/scoring/scores/calculate/', {
      demand_id: demandId,
    });
    return response.data;
  },

  // Récupérer l'historique de paiements
  getPaymentHistory: async (clientId) => {
    const response = await api.get('/scoring/payment-history/', {
      params: { client_id: clientId },
    });
    return response.data;
  },

  // Récupérer les transactions
  getTransactions: async (clientId) => {
    const response = await api.get('/scoring/transactions/', {
      params: { client_id: clientId },
    });
    return response.data;
  },
};

export default scoringService;