// NewDemand.jsx - WORKFLOW CORRIGÉ : UNE SEULE ÉTAPE
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Textarea } from '../../components/common/Textarea';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import demandService from '../../services/demandService';
import { validateDemandForm } from '../../utils/validators';
import { CREDIT_TYPES, CREDIT_TYPE_LABELS, DOCUMENT_TYPE_LABELS } from '../../utils/constants';
import { FileText, Upload, Send } from 'lucide-react';

const NewDemand = () => {
  const navigate = useNavigate();
  
  // NOUVEAU : Une seule étape, tout en une fois
  const [formData, setFormData] = useState({
    credit_type: '',
    amount: '',
    duration_months: '',
    purpose: '',
  });
  
  // Documents upload en temps réel
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const creditTypeOptions = Object.keys(CREDIT_TYPES).map(key => ({
    value: key,
    label: CREDIT_TYPE_LABELS[key]
  }));

  const documentTypeOptions = Object.keys(DOCUMENT_TYPE_LABELS).map(key => ({
    value: key,
    label: DOCUMENT_TYPE_LABELS[key]
  }));

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, documents: 'Fichier trop volumineux (max 5MB)' });
        return;
      }
      
      const newDoc = {
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        type: 'OTHER', // Type par défaut
        size: file.size,
      };
      
      setDocuments(prev => [...prev, newDoc]);
    });
    
    e.target.value = ''; // Reset input
  };

  const removeDocument = (docId) => {
    setDocuments(prev => prev.filter(doc => doc.id !== docId));
  };

  const updateDocumentType = (docId, newType) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === docId ? { ...doc, type: newType } : doc
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation du formulaire
    const validation = validateDemandForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Vérifier qu'au moins un document est fourni
    if (documents.length === 0) {
      setErrors({ documents: 'Veuillez fournir au moins un document' });
      return;
    }

    setLoading(true);
    try {
      // NOUVEAU WORKFLOW : Créer directement la demande avec statut PENDING_ANALYST
      const demand = await demandService.createDemand(formData);
      
      // Upload des documents immédiatement après création
      for (const doc of documents) {
        const formData = new FormData();
        formData.append('file', doc.file);
        formData.append('document_type', doc.type);
        
        try {
          await demandService.uploadDocument(demand.id, formData);
        } catch (error) {
          console.error('Erreur upload document:', error);
        }
      }
      
      setSuccessMessage('Demande soumise avec succès ! Elle est en cours d\'analyse.');
      
      // Redirection vers la page de détail
      setTimeout(() => {
        navigate(`/client/demands/${demand.id}`);
      }, 2000);
      
    } catch (error) {
      setErrors({ submit: error.response?.data?.error || 'Erreur lors de la soumission' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle demande de crédit</h1>
          <p className="text-gray-600 mt-2">
            Remplissez le formulaire et ajoutez vos documents pour soumettre votre demande
          </p>
        </div>

        {successMessage && <Alert type="success" message={successMessage} />}
        {errors.submit && <Alert type="error" message={errors.submit} onClose={() => setErrors({ ...errors, submit: '' })} />}

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Formulaire principal */}
            <div className="lg:col-span-2">
              <Card title="Informations du crédit">
                <div className="space-y-6">
                  <Select
                    label="Type de crédit"
                    name="credit_type"
                    value={formData.credit_type}
                    onChange={handleChange}
                    options={creditTypeOptions}
                    error={errors.credit_type}
                    required
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Montant demandé (FCFA)"
                      name="amount"
                      type="number"
                      value={formData.amount}
                      onChange={handleChange}
                      error={errors.amount}
                      placeholder="Ex: 5000000"
                      required
                    />

                    <Input
                      label="Durée (mois)"
                      name="duration_months"
                      type="number"
                      value={formData.duration_months}
                      onChange={handleChange}
                      error={errors.duration_months}
                      placeholder="Ex: 24"
                      required
                    />
                  </div>

                  <Textarea
                    label="Objet du crédit"
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleChange}
                    error={errors.purpose}
                    placeholder="Décrivez précisément l'utilisation prévue du crédit..."
                    rows={4}
                    required
                  />
                </div>
              </Card>
            </div>

            {/* Upload de documents */}
            <div>
              <Card title="Documents requis">
                <div className="space-y-4">
                  <div className="text-sm text-gray-600">
                    <p className="mb-2">Documents recommandés :</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Carte d'identité</li>
                      <li>Bulletins de salaire (3 derniers)</li>
                      <li>Relevé bancaire</li>
                      <li>Justificatif de domicile</li>
                    </ul>
                  </div>

                  {/* Zone d'upload */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <label className="cursor-pointer">
                      <span className="text-primary-600 hover:text-primary-700 font-medium">
                        Cliquez pour ajouter des fichiers
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, JPG, PNG - Max 5MB par fichier
                    </p>
                  </div>

                  {errors.documents && (
                    <p className="text-red-500 text-sm">{errors.documents}</p>
                  )}

                  {/* Liste des documents */}
                  {documents.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Documents ajoutés :</h4>
                      {documents.map((doc) => (
                        <div key={doc.id} className="bg-gray-50 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-gray-600" />
                              <span className="font-medium text-sm truncate">{doc.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeDocument(doc.id)}
                              className="text-red-500 hover:text-red-700 text-sm"
                            >
                              Supprimer
                            </button>
                          </div>
                          
                          <select
                            value={doc.type}
                            onChange={(e) => updateDocumentType(doc.id, e.target.value)}
                            className="w-full text-xs border border-gray-300 rounded px-2 py-1"
                          >
                            {documentTypeOptions.map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          
                          <p className="text-xs text-gray-500 mt-1">
                            {(doc.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              {/* Récapitulatif */}
              {formData.credit_type && formData.amount && (
                <Card title="Récapitulatif">
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-gray-600">Type</p>
                      <p className="font-medium">{CREDIT_TYPE_LABELS[formData.credit_type]}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Montant</p>
                      <p className="font-bold text-primary-600">
                        {parseInt(formData.amount || 0).toLocaleString()} FCFA
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Durée</p>
                      <p className="font-medium">{formData.duration_months} mois</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Documents</p>
                      <p className="font-medium">{documents.length} fichier(s)</p>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>

          {/* Bouton de soumission */}
          <div className="mt-8">
            <Card>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">Prêt à soumettre votre demande ?</p>
                  <p>
                    Votre demande sera automatiquement analysée et un agent l'examinera dans les plus brefs délais.
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="lg"
                  loading={loading}
                  className="whitespace-nowrap"
                >
                  <Send className="w-5 h-5" />
                  Soumettre la demande
                </Button>
              </div>
            </Card>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default NewDemand;