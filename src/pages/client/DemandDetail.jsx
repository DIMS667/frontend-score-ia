// DemandDetail.jsx - SCORE MASQUÉ POUR LE CLIENT
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import demandService from '../../services/demandService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS, DOCUMENT_TYPE_LABELS } from '../../utils/constants';
import { ArrowLeft, FileText, Upload, XCircle, CheckCircle, Clock, X } from 'lucide-react';

const DemandDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [demand, setDemand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchDemandDetails();
  }, [id]);

  const fetchDemandDetails = async () => {
    try {
      const demandData = await demandService.getDemandById(id);
      setDemand(demandData);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors du chargement' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', 'OTHER');

    try {
      await demandService.uploadDocument(id, formData);
      setMessage({ type: 'success', text: 'Document ajouté avec succès' });
      fetchDemandDetails();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de l\'ajout du document' });
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await demandService.cancelDemand(id);
      setMessage({ type: 'success', text: 'Demande annulée avec succès' });
      setShowCancelModal(false);
      fetchDemandDetails();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de l\'annulation' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" />
      </Layout>
    );
  }

  if (!demand) {
    return (
      <Layout>
        <Alert type="error" message="Demande introuvable" />
      </Layout>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING_ANALYST':
        return <Clock className="w-6 h-6 text-yellow-600" />;
      case 'APPROVED':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'REJECTED':
        return <XCircle className="w-6 h-6 text-red-600" />;
      case 'CANCELLED':
        return <X className="w-6 h-6 text-gray-600" />;
      default:
        return <Clock className="w-6 h-6 text-gray-600" />;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'PENDING_ANALYST':
        return 'Votre demande est en cours d\'analyse par nos experts. Vous recevrez une notification dès qu\'une décision sera prise.';
      case 'APPROVED':
        return 'Félicitations ! Votre demande de crédit a été approuvée. Un conseiller vous contactera sous peu pour finaliser votre dossier.';
      case 'REJECTED':
        return 'Votre demande de crédit n\'a pas pu être acceptée cette fois-ci. Consultez le commentaire ci-dessous pour plus de détails.';
      case 'CANCELLED':
        return 'Votre demande a été annulée.';
      default:
        return '';
    }
  };

  const canUploadDocuments = demand.status === 'PENDING_ANALYST';
  const canCancel = demand.status === 'PENDING_ANALYST';

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/client/demands')} className="btn btn-secondary">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">Demande #{demand.id}</h1>
            <p className="text-gray-600 mt-1">
              Créée le {formatDateTime(demand.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {getStatusIcon(demand.status)}
            <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]} text-lg px-4 py-2`}>
              {DEMAND_STATUS_LABELS[demand.status]}
            </span>
          </div>
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        {/* Message de statut */}
        <Card>
          <div className="flex items-start gap-4">
            {getStatusIcon(demand.status)}
            <div>
              <h3 className="font-semibold text-lg mb-2">
                {DEMAND_STATUS_LABELS[demand.status]}
              </h3>
              <p className="text-gray-700">{getStatusMessage(demand.status)}</p>
            </div>
          </div>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <Card title="Détails de votre demande">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600">Type de crédit</p>
                  <p className="font-semibold text-lg">{demand.credit_type_display}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Montant demandé</p>
                  <p className="font-semibold text-2xl text-primary-600">{formatCurrency(demand.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Durée souhaitée</p>
                  <p className="font-semibold text-lg">{demand.duration_months} mois</p>
                </div>
                {demand.approved_amount && (
                  <div>
                    <p className="text-sm text-gray-600">Montant approuvé</p>
                    <p className="font-semibold text-2xl text-green-600">{formatCurrency(demand.approved_amount)}</p>
                  </div>
                )}
                {demand.approved_duration && (
                  <div>
                    <p className="text-sm text-gray-600">Durée approuvée</p>
                    <p className="font-semibold text-lg">{demand.approved_duration} mois</p>
                  </div>
                )}
                {demand.interest_rate && (
                  <div>
                    <p className="text-sm text-gray-600">Taux d'intérêt</p>
                    <p className="font-semibold text-lg">{demand.interest_rate}% / an</p>
                  </div>
                )}
                {demand.monthly_payment && (
                  <div>
                    <p className="text-sm text-gray-600">Mensualité</p>
                    <p className="font-semibold text-lg text-primary-600">{formatCurrency(demand.monthly_payment)}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Objet du crédit</p>
                <p className="text-gray-800">{demand.purpose}</p>
              </div>
            </Card>

            {/* Documents */}
            <Card title="Documents fournis">
              {demand.documents && demand.documents.length > 0 ? (
                <div className="space-y-3">
                  {demand.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-600" />
                        <div>
                          <p className="font-medium text-sm">{doc.original_filename}</p>
                          <p className="text-xs text-gray-500">
                            {DOCUMENT_TYPE_LABELS[doc.document_type]} • {doc.file_size_display}
                          </p>
                        </div>
                      </div>
                      <a 
                        href={doc.file} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        Voir
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">Aucun document fourni</p>
              )}

              {canUploadDocuments && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <label className="btn btn-secondary cursor-pointer">
                    <Upload className="w-5 h-5" />
                    {uploading ? 'Ajout en cours...' : 'Ajouter un document'}
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={handleFileUpload} 
                      disabled={uploading}
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    Formats acceptés : PDF, JPG, PNG - Taille max : 5MB
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Informations de suivi */}
            <Card title="Suivi de votre demande">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-sm">Demande reçue</p>
                    <p className="text-xs text-gray-600">{formatDateTime(demand.created_at)}</p>
                  </div>
                </div>

                {demand.status !== 'PENDING_ANALYST' && demand.decision_date && (
                  <div className={`flex items-center gap-3 p-3 rounded-lg ${
                    demand.status === 'APPROVED' ? 'bg-green-50' :
                    demand.status === 'REJECTED' ? 'bg-red-50' :
                    'bg-gray-50'
                  }`}>
                    {getStatusIcon(demand.status)}
                    <div>
                      <p className="font-medium text-sm">Décision prise</p>
                      <p className="text-xs text-gray-600">{formatDateTime(demand.decision_date)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Actions disponibles */}
            {canCancel && (
              <Card title="Actions">
                <div className="space-y-3">
                  <Button 
                    variant="danger" 
                    onClick={() => setShowCancelModal(true)}
                    className="w-full"
                  >
                    <X className="w-5 h-5" />
                    Annuler ma demande
                  </Button>
                  <p className="text-xs text-gray-500">
                    Vous pouvez annuler votre demande tant qu'elle n'a pas été traitée.
                  </p>
                </div>
              </Card>
            )}

            {/* Commentaire de décision */}
            {demand.decision_comment && (
              <Card title="Commentaire">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{demand.decision_comment}</p>
                  {demand.assigned_agent && (
                    <p className="text-xs text-gray-500 mt-2">
                      Par {demand.assigned_agent.first_name} {demand.assigned_agent.last_name}
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Modal d'annulation */}
        <Modal
          isOpen={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          title="Annuler votre demande"
        >
          <div className="space-y-4">
            <Alert 
              type="warning" 
              message="Êtes-vous sûr de vouloir annuler cette demande ? Cette action est irréversible." 
            />
            
            <div className="flex gap-4 justify-end pt-4">
              <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
                Garder ma demande
              </Button>
              <Button variant="danger" onClick={handleCancel} loading={cancelling}>
                Confirmer l'annulation
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
};

export default DemandDetail;