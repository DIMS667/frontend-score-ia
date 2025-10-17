// notificationService.js
export const notificationService = {
  // Récupérer toutes les notifications
  getAllNotifications: async () => {
    const response = await api.get('/notifications/');
    return response.data;
  },

  // Marquer une notification comme lue
  markAsRead: async (notificationId) => {
    const response = await api.post(`/notifications/${notificationId}/mark_as_read/`);
    return response.data;
  },

  // Marquer toutes les notifications comme lues
  markAllAsRead: async () => {
    const response = await api.post('/notifications/mark_all_as_read/');
    return response.data;
  },

  // Récupérer les notifications non lues
  getUnreadNotifications: async () => {
    const response = await api.get('/notifications/', {
      params: { is_read: false },
    });
    return response.data;
  },

  // Compter les notifications non lues
  getUnreadCount: async () => {
    const response = await api.get('/notifications/', {
      params: { is_read: false },
    });
    return response.data.count || 0;
  },
};