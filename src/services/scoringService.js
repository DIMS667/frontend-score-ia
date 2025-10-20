import api from './api';

const scoringService = {
  // Récupérer tous les scores
  getAllScores: async (params = {}) => {
    const response = await api.get('/scoring/scores/', { params });
    return response.data;
  },

  // CORRIGÉ : Récupérer le score d'une demande spécifique
  getScoreByDemandId: async (demandId) => {
    const response = await api.get(`/scoring/scores/by_demand/?demand_id=${demandId}`);
    return response.data;
  },

  // ALTERNATIVE : Utiliser les query params (si la vue principale supporte le filtrage)
  getScoreByDemandIdAlt: async (demandId) => {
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

  // NOUVEAU : Récupérer le score directement depuis le serializer de demande
  getScoreFromDemand: async (demandId) => {
    try {
      // Utiliser l'endpoint demands qui inclut déjà le score
      const response = await api.get(`/demands/${demandId}/`);
      return {
        score_value: response.data.score_value,
        // Le reste des données du score n'est pas dans le serializer de demande
        // Il faut utiliser getScoreByDemandId pour les détails complets
      };
    } catch (error) {
      console.error('Erreur lors de la récupération du score depuis la demande:', error);
      return null;
    }
  },
};

export default scoringService;