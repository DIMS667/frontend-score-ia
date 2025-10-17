/**
 * Fonctions de validation
 */

// Valide un email
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Valide un mot de passe (min 8 caractères)
export const validatePassword = (password) => {
  return password && password.length >= 8;
};

// Valide un numéro de téléphone camerounais
export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 9 && (cleaned.startsWith('6') || cleaned.startsWith('2'));
};

// Valide un montant
export const validateAmount = (amount, min = 100000, max = 100000000) => {
  const num = parseFloat(amount);
  return !isNaN(num) && num >= min && num <= max;
};

// Valide une durée
export const validateDuration = (duration, min = 6, max = 360) => {
  const num = parseInt(duration);
  return !isNaN(num) && num >= min && num <= max;
};

// Valide un fichier
export const validateFile = (file, maxSize = 5242880) => {
  if (!file) return { valid: false, error: 'Aucun fichier sélectionné' };
  
  if (file.size > maxSize) {
    return { valid: false, error: 'Fichier trop volumineux (max 5MB)' };
  }
  
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/pdf',
  ];
  
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Type de fichier non autorisé (JPG, PNG, PDF uniquement)' };
  }
  
  return { valid: true };
};

// Valide un formulaire de demande
export const validateDemandForm = (formData) => {
  const errors = {};
  
  // Montant
  if (!formData.amount) {
    errors.amount = 'Le montant est requis';
  } else if (!validateAmount(formData.amount)) {
    errors.amount = 'Montant invalide (entre 100,000 et 100,000,000 FCFA)';
  }
  
  // Durée
  if (!formData.duration_months) {
    errors.duration_months = 'La durée est requise';
  } else if (!validateDuration(formData.duration_months)) {
    errors.duration_months = 'Durée invalide (entre 6 et 360 mois)';
  }
  
  // Type de crédit
  if (!formData.credit_type) {
    errors.credit_type = 'Le type de crédit est requis';
  }
  
  // Objet du crédit
  if (!formData.purpose || formData.purpose.trim().length < 10) {
    errors.purpose = 'L\'objet du crédit doit contenir au moins 10 caractères';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Valide un formulaire de profil
export const validateProfileForm = (formData) => {
  const errors = {};
  
  // CNI
  if (!formData.cni_number || formData.cni_number.length < 5) {
    errors.cni_number = 'Numéro CNI invalide';
  }
  
  // Date de naissance
  if (!formData.birth_date) {
    errors.birth_date = 'La date de naissance est requise';
  } else {
    const birthDate = new Date(formData.birth_date);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    if (age < 21 || age > 65) {
      errors.birth_date = 'L\'âge doit être entre 21 et 65 ans';
    }
  }
  
  // Revenu mensuel
  if (!formData.monthly_income || formData.monthly_income < 50000) {
    errors.monthly_income = 'Revenu mensuel invalide (minimum 50,000 FCFA)';
  }
  
  // Adresse
  if (!formData.address || formData.address.trim().length < 10) {
    errors.address = 'Adresse invalide (minimum 10 caractères)';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};