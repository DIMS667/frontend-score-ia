import api from './api';

const ruleService = {
  // Récupérer toutes les règles métier
  getAllRules: async (params = {}) => {
    const response = await api.get('/rules/rules/', { params });
    return response.data;
  },

  // Récupérer une règle par ID
  getRuleById: async (id) => {
    const response = await api.get(`/rules/rules/${id}/`);
    return response.data;
  },

  // Créer une nouvelle règle (Agent uniquement)
  createRule: async (ruleData) => {
    const response = await api.post('/rules/rules/', ruleData);
    return response.data;
  },

  // Mettre à jour une règle
  updateRule: async (id, ruleData) => {
    const response = await api.put(`/rules/rules/${id}/`, ruleData);
    return response.data;
  },

  // Supprimer une règle
  deleteRule: async (id) => {
    const response = await api.delete(`/rules/rules/${id}/`);
    return response.data;
  },

  // Évaluer les règles pour une demande
  evaluateDemand: async (demandId) => {
    const response = await api.post('/rules/rules/evaluate_demand/', {
      demand_id: demandId,
    });
    return response.data;
  },

  // Récupérer les évaluations de règles
  getRuleEvaluations: async (demandId) => {
    const response = await api.get('/rules/evaluations/', {
      params: { demand_id: demandId },
    });
    return response.data;
  },

  // Récupérer tous les produits de crédit
  getAllProducts: async () => {
    const response = await api.get('/rules/products/');
    return response.data;
  },

  // Récupérer un produit par ID
  getProductById: async (id) => {
    const response = await api.get(`/rules/products/${id}/`);
    return response.data;
  },

  // Créer un produit de crédit (Agent uniquement)
  createProduct: async (productData) => {
    const response = await api.post('/rules/products/', productData);
    return response.data;
  },

  // Mettre à jour un produit
  updateProduct: async (id, productData) => {
    const response = await api.put(`/rules/products/${id}/`, productData);
    return response.data;
  },

  // Vérifier l'éligibilité pour un produit
  checkProductEligibility: async (productId, demandId) => {
    const response = await api.post(`/rules/products/${productId}/check_eligibility/`, {
      demand_id: demandId,
    });
    return response.data;
  },
};

export default ruleService;