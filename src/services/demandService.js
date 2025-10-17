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

  // Créer une nouvelle demande
  createDemand: async (demandData) => {
    const response = await api.post('/demands/', demandData);
    return response.data;
  },

  // Mettre à jour une demande
  updateDemand: async (id, demandData) => {
    const response = await api.put(`/demands/${id}/`, demandData);
    return response.data;
  },

  // Soumettre une demande
  submitDemand: async (id) => {
    const response = await api.post(`/demands/${id}/submit/`);
    return response.data;
  },

  // Approuver une demande (Agent)
  approveDemand: async (id, approvalData) => {
    const response = await api.post(`/demands/${id}/approve/`, approvalData);
    return response.data;
  },

  // Rejeter une demande (Agent)
  rejectDemand: async (id, rejectionData) => {
    const response = await api.post(`/demands/${id}/reject/`, rejectionData);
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
};

export default demandService;