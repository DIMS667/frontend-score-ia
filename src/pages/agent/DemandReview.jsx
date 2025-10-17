import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { Textarea } from '../../components/common/Textarea';
import { Input } from '../../components/common/Input';
import demandService from '../../services/demandService';
import scoringService from '../../services/scoringService';
import userService from '../../services/userService';
import { formatCurrency, formatDateTime, formatPercent } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS } from '../../utils/constants';
import { ArrowLeft, CheckCircle, XCircle, User, FileText, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

const DemandReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [demand, setDemand] = useState(null);
  const [score, setScore] = useState(null);
  const [clientProfile, setClientProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Modals
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  
  // Forms
  const [approvalData, setApprovalData] = useState({
    approved_amount: '',
    approved_duration: '',
    interest_rate: '8.5',
    comment: '',
  });
  const [rejectionComment, setRejectionComment] = useState('');
  
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchDemandDetails();
  }, [id]);

  const fetchDemandDetails = async () => {
    try {
      const demandData = await demandService.getDemandById(id);
      setDemand(demandData);
      
      // Initialiser les données d'approbation
      setApprovalData({
        approved_amount: demandData.amount,
        approved_duration: demandData.duration_months,
        interest_rate: '8.5',
        comment: '',
      });

      // Charger le score
      try {
        const scoreData = await scoringService.getScoreByDemandId(id);
        setScore(scoreData);
      } catch (error) {
        console.log('Score non disponible');
      }

      // Charger le profil client
      if (demandData.client) {
        try {
          const profileData = await userService.getClientProfile(demandData.client.id);
          setClientProfile(profileData);
        } catch (error) {
          console.log('Profil non disponible');
        }
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors du chargement' });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!approvalData.approved_amount || !approvalData.approved_duration) {
      setMessage({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }

    setProcessing(true);
    try {
      await demandService.approveDemand(id, approvalData);
      setMessage({ type: 'success', text: 'Demande approuvée avec succès' });
      setShowApproveModal(false);
      setTimeout(() => navigate('/agent/demands'), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de l\'approbation' });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionComment.trim()) {
      setMessage({ type: 'error', text: 'Un commentaire est obligatoire pour rejeter' });
      return;
    }

    setProcessing(true);
    try {
      await demandService.rejectDemand(id, { comment: rejectionComment });
      setMessage({ type: 'success', text: 'Demande rejetée' });
      setShowRejectModal(false);
      setTimeout(() => navigate('/agent/demands'), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors du rejet' });
    } finally {
      setProcessing(false);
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

  const canDecide = demand.status === 'PENDING_ANALYST' || demand.status === 'SUBMITTED';

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/agent/demands')} className="btn btn-secondary">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">Examen de la demande #{demand.id}</h1>
            <p className="text-gray-600 mt-1">Client : {demand.client?.first_name} {demand.client?.last_name}</p>
          </div>
          <span className={`badge text-lg px-4 py-2 ${
            demand.status === 'APPROVED' ? 'badge-success' :
            demand.status === 'REJECTED' ? 'badge-danger' :
            demand.status === 'PENDING_ANALYST' ? 'badge-warning' :
            'badge-info'
          }`}>
            {DEMAND_STATUS_LABELS[demand.status]}
          </span>
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        {/* Boutons de décision */}
        {canDecide && (
          <Card className="bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex gap-4 justify-center">
              <Button onClick={() => setShowApproveModal(true)} variant="success" size="lg">
                <CheckCircle className="w-5 h-5" />
                Approuver la demande
              </Button>
              <Button onClick={() => setShowRejectModal(true)} variant="danger" size="lg">
                <XCircle className="w-5 h-5" />
                Rejeter la demande
              </Button>
            </div>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations crédit */}
            <Card title="Détails du crédit demandé">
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
                <div>
                  <p className="text-sm text-gray-600">Mensualité estimée</p>
                  <p className="font-semibold text-lg">
                    {demand.monthly_payment ? formatCurrency(demand.monthly_payment) : 'À calculer'}
                  </p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Objet du crédit</p>
                <p className="text-gray-800">{demand.purpose}</p>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <p>Soumise le : {formatDateTime(demand.submitted_at || demand.created_at)}</p>
              </div>
            </Card>

            {/* SCORING - Section la plus importante */}
            {score && (
              <Card title="Analyse de Crédit - Score IA">
                {/* Score principal */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="text-center p-6 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl">
                    <p className="text-sm text-gray-700 mb-2 font-medium">Score Global</p>
                    <div className={`text-6xl font-bold ${
                      score.score_value >= 700 ? 'text-green-600' :
                      score.score_value >= 500 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {score.score_value}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">/1000</p>
                    
                    {/* Barre de progression */}
                    <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all ${
                          score.score_value >= 700 ? 'bg-green-500' :
                          score.score_value >= 500 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${(score.score_value / 1000) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-center p-6 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-700 mb-2 font-medium">Niveau de Risque</p>
                    <div className="flex items-center justify-center mt-4">
                      {score.risk_level === 'LOW' && <TrendingUp className="w-12 h-12 text-green-600" />}
                      {score.risk_level === 'MEDIUM' && <TrendingUp className="w-12 h-12 text-yellow-600" />}
                      {(score.risk_level === 'HIGH' || score.risk_level === 'VERY_HIGH') && <TrendingDown className="w-12 h-12 text-red-600" />}
                    </div>
                    <p className={`text-xl font-bold mt-2 ${
                      score.risk_level === 'LOW' ? 'text-green-600' :
                      score.risk_level === 'MEDIUM' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {score.risk_level_display}
                    </p>
                  </div>

                  <div className="text-center p-6 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-700 mb-2 font-medium">Recommandation IA</p>
                    <div className="flex items-center justify-center mt-4">
                      {score.ai_recommendation === 'AUTO_APPROVE' && <CheckCircle className="w-12 h-12 text-green-600" />}
                      {score.ai_recommendation === 'MANUAL_REVIEW' && <AlertTriangle className="w-12 h-12 text-yellow-600" />}
                      {score.ai_recommendation === 'AUTO_REJECT' && <XCircle className="w-12 h-12 text-red-600" />}
                    </div>
                    <p className={`text-lg font-semibold mt-2 ${
                      score.ai_recommendation === 'AUTO_APPROVE' ? 'text-green-600' :
                      score.ai_recommendation === 'MANUAL_REVIEW' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {score.ai_recommendation_display}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Confiance: {formatPercent(score.confidence_level)}</p>
                  </div>
                </div>

                {/* Facteurs d'influence */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-green-700 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Facteurs Positifs
                    </h4>
                    {score.factors_positive.length > 0 ? (
                      <ul className="space-y-3">
                        {score.factors_positive.map((factor, idx) => (
                          <li key={idx} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{factor.factor}</p>
                                <p className="text-sm text-gray-600 mt-1">{factor.value}</p>
                              </div>
                              <span className="text-green-600 font-bold text-lg ml-2">
                                +{factor.impact}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500 text-sm">Aucun facteur positif identifié</p>
                    )}
                  </div>

                  <div>
                    <h4 className="font-semibold text-red-700 mb-4 flex items-center gap-2">
                      <XCircle className="w-5 h-5" />
                      Facteurs Négatifs
                    </h4>
                    {score.factors_negative.length > 0 ? (
                      <ul className="space-y-3">
                        {score.factors_negative.map((factor, idx) => (
                          <li key={idx} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{factor.factor}</p>
                                <p className="text-sm text-gray-600 mt-1">{factor.value}</p>
                              </div>
                              <span className="text-red-600 font-bold text-lg ml-2">
                                {factor.impact}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500 text-sm">Aucun facteur négatif identifié</p>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {/* Documents */}
            <Card title="Documents fournis">
              {demand.documents && demand.documents.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-3">
                  {demand.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-600" />
                        <div>
                          <p className="font-medium text-sm">{doc.original_filename}</p>
                          <p className="text-xs text-gray-500">{doc.document_type}</p>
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
            </Card>
          </div>

          {/* Sidebar - Profil client */}
          <div className="space-y-6">
            <Card title="Profil Client">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold">{demand.client?.first_name} {demand.client?.last_name}</p>
                    <p className="text-sm text-gray-600">{demand.client?.email}</p>
                  </div>
                </div>

                {clientProfile && (
                  <>
                    <div>
                      <p className="text-xs text-gray-600">CNI</p>
                      <p className="font-medium">{clientProfile.cni_number}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Statut professionnel</p>
                      <p className="font-medium">{clientProfile.employment_status}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Employeur</p>
                      <p className="font-medium">{clientProfile.employer || 'N/A'}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Secteur</p>
                      <p className="font-medium">{clientProfile.sector || 'N/A'}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Ancienneté</p>
                      <p className="font-medium">{clientProfile.seniority_years} ans</p>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-600">Revenu mensuel</p>
                      <p className="font-bold text-lg text-primary-600">
                        {formatCurrency(clientProfile.monthly_income)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Crédits en cours</p>
                      <p className="font-medium">{clientProfile.existing_credits}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Taux d'endettement</p>
                      <p className={`font-bold text-lg ${
                        clientProfile.debt_ratio > 40 ? 'text-red-600' :
                        clientProfile.debt_ratio > 33 ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {formatPercent(clientProfile.debt_ratio)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600">Ancienneté banque</p>
                      <p className="font-medium">{clientProfile.bank_seniority_months} mois</p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Historique des commentaires */}
            {demand.comments && demand.comments.length > 0 && (
              <Card title="Commentaires">
                <div className="space-y-3">
                  {demand.comments.map((comment) => (
                    <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">
                        {comment.author?.first_name} - {formatDateTime(comment.created_at)}
                      </p>
                      <p className="text-sm text-gray-800">{comment.content}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Modals */}
        <Modal
          isOpen={showApproveModal}
          onClose={() => setShowApproveModal(false)}
          title="Approuver la demande"
          size="lg"
        >
          <div className="space-y-4">
            <Alert type="success" message="Vous êtes sur le point d'approuver cette demande de crédit" />
            
            <Input
              label="Montant approuvé (FCFA)"
              type="number"
              value={approvalData.approved_amount}
              onChange={(e) => setApprovalData({ ...approvalData, approved_amount: e.target.value })}
              required
            />

            <Input
              label="Durée approuvée (mois)"
              type="number"
              value={approvalData.approved_duration}
              onChange={(e) => setApprovalData({ ...approvalData, approved_duration: e.target.value })}
              required
            />

            <Input
              label="Taux d'intérêt (%)"
              type="number"
              step="0.1"
              value={approvalData.interest_rate}
              onChange={(e) => setApprovalData({ ...approvalData, interest_rate: e.target.value })}
              required
            />

            <Textarea
              label="Commentaire (optionnel)"
              value={approvalData.comment}
              onChange={(e) => setApprovalData({ ...approvalData, comment: e.target.value })}
              rows={3}
            />

            <div className="flex gap-4 justify-end pt-4">
              <Button variant="secondary" onClick={() => setShowApproveModal(false)}>
                Annuler
              </Button>
              <Button variant="success" onClick={handleApprove} loading={processing}>
                Confirmer l'approbation
              </Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          title="Rejeter la demande"
        >
          <div className="space-y-4">
            <Alert type="error" message="Vous êtes sur le point de rejeter cette demande" />
            
            <Textarea
              label="Motif du rejet (obligatoire)"
              value={rejectionComment}
              onChange={(e) => setRejectionComment(e.target.value)}
              rows={4}
              required
              placeholder="Expliquez les raisons du rejet..."
            />

            <div className="flex gap-4 justify-end pt-4">
              <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
                Annuler
              </Button>
              <Button variant="danger" onClick={handleReject} loading={processing}>
                Confirmer le rejet
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
};

export default DemandReview;