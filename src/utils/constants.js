// Statuts des demandes - WORKFLOW CORRIGÉ
export const DEMAND_STATUS = {
  PENDING_ANALYST: 'PENDING_ANALYST',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  // SUPPRIMÉ : DRAFT, SUBMITTED, IN_ANALYSIS
};

export const DEMAND_STATUS_LABELS = {
  PENDING_ANALYST: 'En attente d\'analyse',
  APPROVED: 'Approuvée',
  REJECTED: 'Rejetée',
  CANCELLED: 'Annulée',
  // SUPPRIMÉ : les anciens statuts
};

export const DEMAND_STATUS_COLORS = {
  PENDING_ANALYST: 'bg-orange-100 text-orange-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
  // SUPPRIMÉ : les anciens statuts
};

// Types de crédit
export const CREDIT_TYPES = {
  CONSUMPTION: 'CONSUMPTION',
  REAL_ESTATE: 'REAL_ESTATE',
  AUTO: 'AUTO',
  BUSINESS: 'BUSINESS',
};

export const CREDIT_TYPE_LABELS = {
  CONSUMPTION: 'Crédit à la consommation',
  REAL_ESTATE: 'Crédit immobilier',
  AUTO: 'Crédit automobile',
  BUSINESS: 'Crédit professionnel',
};

// Niveaux de risque
export const RISK_LEVELS = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  VERY_HIGH: 'VERY_HIGH',
};

export const RISK_LEVEL_LABELS = {
  LOW: 'Risque Faible',
  MEDIUM: 'Risque Modéré',
  HIGH: 'Risque Élevé',
  VERY_HIGH: 'Risque Très Élevé',
};

export const RISK_LEVEL_COLORS = {
  LOW: 'text-green-600',
  MEDIUM: 'text-yellow-600',
  HIGH: 'text-orange-600',
  VERY_HIGH: 'text-red-600',
};

// Types de documents
export const DOCUMENT_TYPES = {
  CNI: 'CNI',
  PAYSLIP: 'PAYSLIP',
  PROOF_OF_ADDRESS: 'PROOF_OF_ADDRESS',
  BANK_STATEMENT: 'BANK_STATEMENT',
  OTHER: 'OTHER',
};

export const DOCUMENT_TYPE_LABELS = {
  CNI: 'Carte Nationale d\'Identité',
  PAYSLIP: 'Bulletin de salaire',
  PROOF_OF_ADDRESS: 'Justificatif de domicile',
  BANK_STATEMENT: 'Relevé bancaire',
  OTHER: 'Autre',
};

// Recommandations IA
export const AI_RECOMMENDATIONS = {
  AUTO_APPROVE: 'AUTO_APPROVE',
  MANUAL_REVIEW: 'MANUAL_REVIEW',
  AUTO_REJECT: 'AUTO_REJECT',
};

export const AI_RECOMMENDATION_LABELS = {
  AUTO_APPROVE: 'Approbation recommandée',
  MANUAL_REVIEW: 'Examen manuel requis',
  AUTO_REJECT: 'Rejet recommandé',
};

export const AI_RECOMMENDATION_COLORS = {
  AUTO_APPROVE: 'text-green-600',
  MANUAL_REVIEW: 'text-yellow-600',
  AUTO_REJECT: 'text-red-600',
};

// Rôles utilisateurs
export const USER_ROLES = {
  CLIENT: 'CLIENT',
  AGENT: 'AGENT',
};

// Limites
export const LIMITS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_FILES_PER_DEMAND: 10,
  MIN_CREDIT_AMOUNT: 100000,
  MAX_CREDIT_AMOUNT: 100000000,
  MIN_DURATION_MONTHS: 6,
  MAX_DURATION_MONTHS: 360,
};

// Routes
export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  
  // Client
  CLIENT_DASHBOARD: '/client/dashboard',
  CLIENT_NEW_DEMAND: '/client/demands/new',
  CLIENT_MY_DEMANDS: '/client/demands',
  CLIENT_DEMAND_DETAIL: '/client/demands/:id',
  CLIENT_PROFILE: '/client/profile',
  
  // Agent
  AGENT_DASHBOARD: '/agent/dashboard',
  AGENT_DEMANDS_LIST: '/agent/demands',
  AGENT_DEMAND_REVIEW: '/agent/demands/:id',
  AGENT_REPORTS: '/agent/reports',
  AGENT_RULES: '/agent/rules',
  AGENT_AUDIT: '/agent/audit',
  AGENT_SETTINGS: '/agent/settings',
};

// Messages
export const MESSAGES = {
  SUCCESS: {
    LOGIN: 'Connexion réussie !',
    REGISTER: 'Inscription réussie !',
    DEMAND_CREATED: 'Demande soumise avec succès',
    DEMAND_APPROVED: 'Demande approuvée',
    DEMAND_REJECTED: 'Demande rejetée',
    DEMAND_CANCELLED: 'Demande annulée',
    DOCUMENT_UPLOADED: 'Document ajouté avec succès',
    PROFILE_UPDATED: 'Profil mis à jour',
  },
  ERROR: {
    GENERIC: 'Une erreur est survenue',
    LOGIN_FAILED: 'Identifiants invalides',
    NETWORK: 'Erreur de connexion au serveur',
    FILE_TOO_LARGE: 'Fichier trop volumineux (max 5MB)',
    UNAUTHORIZED: 'Accès non autorisé',
    DEMAND_NOT_FOUND: 'Demande introuvable',
    INVALID_STATUS: 'Statut de demande invalide',
  },
};

// Types de notifications
export const NOTIFICATION_TYPES = {
  DEMAND_SUBMITTED: 'DEMAND_SUBMITTED',
  DEMAND_APPROVED: 'DEMAND_APPROVED',
  DEMAND_REJECTED: 'DEMAND_REJECTED',
  DEMAND_CANCELLED: 'DEMAND_CANCELLED',
  NEW_DEMAND_FOR_REVIEW: 'NEW_DEMAND_FOR_REVIEW',
  DOCUMENT_UPLOADED: 'DOCUMENT_UPLOADED',
};

// Étapes du workflow
export const WORKFLOW_STEPS = [
  {
    key: 'submit',
    label: 'Soumission',
    description: 'Le client remplit le formulaire et ajoute les documents',
    icon: 'FileText',
  },
  {
    key: 'analysis',
    label: 'Analyse automatique',
    description: 'Le système calcule automatiquement le score de crédit',
    icon: 'Brain',
  },
  {
    key: 'review',
    label: 'Examen agent',
    description: 'Un agent examine la demande et prend une décision',
    icon: 'User',
  },
  {
    key: 'decision',
    label: 'Décision finale',
    description: 'Le client reçoit la réponse (approuvée ou rejetée)',
    icon: 'CheckCircle',
  },
];