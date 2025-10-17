import api from './api';

const userService = {
  // Récupérer le profil client
  getClientProfile: async (userId) => {
    const response = await api.get(`/auth/profiles/${userId}/`);
    return response.data;
  },

  // Récupérer mon profil client
  getMyProfile: async () => {
    const response = await api.get('/auth/profiles/');
    return response.data.results?.[0] || null;
  },

  // Mettre à jour le profil client
  updateClientProfile: async (profileId, profileData) => {
    const response = await api.put(`/auth/profiles/${profileId}/`, profileData);
    return response.data;
  },

  // Créer/Mettre à jour partiellement le profil
  patchClientProfile: async (profileId, profileData) => {
    const response = await api.patch(`/auth/profiles/${profileId}/`, profileData);
    return response.data;
  },
};

export default userService;