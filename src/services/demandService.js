import api from './api';

const demandService = {
  // Récupérer toutes les demandes
  getAllDemands: async (params = {}) => {
    const response = await api.get('/demands/', { params });
    return response.data;
  },

  // Récupérer une demande par ID
  getDemandById: async (id) => {
    const response = await api.get(`/demands/${id}/`);
    return response.data;
  },

  // NOUVEAU WORKFLOW : Créer une demande directement avec statut PENDING_ANALYST
  createDemand: async (demandData) => {
    const response = await api.post('/demands/', demandData);
    return response.data;
    // Plus besoin de .submit() ensuite - la demande est directement créée avec le bon statut
  },

  // Mettre à jour une demande
  updateDemand: async (id, demandData) => {
    const response = await api.put(`/demands/${id}/`, demandData);
    return response.data;
  },

  // SUPPRIMÉ : submitDemand() - plus nécessaire avec le nouveau workflow

  // Approuver une demande (Agent uniquement)
  approveDemand: async (id, approvalData) => {
    const response = await api.post(`/demands/${id}/approve/`, approvalData);
    return response.data;
  },

  // Rejeter une demande (Agent uniquement)
  rejectDemand: async (id, rejectionData) => {
    const response = await api.post(`/demands/${id}/reject/`, rejectionData);
    return response.data;
  },

  // Annuler une demande (Client uniquement)
  cancelDemand: async (id) => {
    const response = await api.post(`/demands/${id}/cancel/`);
    return response.data;
  },

  // Uploader un document
  uploadDocument: async (demandId, formData) => {
    const response = await api.post(`/demands/${demandId}/upload_document/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Ajouter un commentaire
  addComment: async (demandId, commentData) => {
    const response = await api.post(`/demands/${demandId}/add_comment/`, commentData);
    return response.data;
  },

  // Supprimer une demande
  deleteDemand: async (id) => {
    const response = await api.delete(`/demands/${id}/`);
    return response.data;
  },

  // Récupérer les documents d'une demande
  getDocuments: async (demandId) => {
    const response = await api.get('/demands/documents/', {
      params: { demand_id: demandId },
    });
    return response.data;
  },

  // Statistiques pour dashboard
  getStatistics: async () => {
    const response = await api.get('/demands/statistics/');
    return response.data;
  },

  // Export de demandes
  exportDemands: async (params = {}) => {
    const response = await api.get('/demands/export/', { params });
    return response.data;
  },

  // Récupérer l'historique des modifications d'une demande
  getDemandHistory: async (id) => {
    const response = await api.get(`/demands/${id}/history/`);
    return response.data;
  },
};

export default demandService;