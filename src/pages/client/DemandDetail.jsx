// DemandDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import demandService from '../../services/demandService';
import scoringService from '../../services/scoringService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { ArrowLeft, FileText, Upload, Send } from 'lucide-react';

const DemandDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [demand, setDemand] = useState(null);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchDemandDetails();
  }, [id]);

  const fetchDemandDetails = async () => {
    try {
      const demandData = await demandService.getDemandById(id);
      setDemand(demandData);

      // Charger le score si disponible
      if (demandData.status !== 'DRAFT') {
        try {
          const scoreData = await scoringService.getScoreByDemandId(id);
          setScore(scoreData);
        } catch (error) {
          console.log('Score non disponible');
        }
      }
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
      setMessage({ type: 'success', text: 'Document uploadé avec succès' });
      fetchDemandDetails();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de l\'upload' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await demandService.submitDemand(id);
      setMessage({ type: 'success', text: 'Demande soumise avec succès' });
      fetchDemandDetails();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la soumission' });
    } finally {
      setSubmitting(false);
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
          <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]} text-lg px-4 py-2`}>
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

        {/* Informations principales */}
        <Card title="Informations du crédit">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Type de crédit</p>
              <p className="font-semibold text-lg">{demand.credit_type_display}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Montant demandé</p>
              <p className="font-semibold text-lg text-primary-600">{formatCurrency(demand.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Durée</p>
              <p className="font-semibold text-lg">{demand.duration_months} mois</p>
            </div>
            {demand.approved_amount && (
              <div>
                <p className="text-sm text-gray-600">Montant approuvé</p>
                <p className="font-semibold text-lg text-green-600">{formatCurrency(demand.approved_amount)}</p>
              </div>
            )}
          </div>

          <div className="mt-6">
            <p className="text-sm text-gray-600 mb-2">Objet du crédit</p>
            <p className="text-gray-800">{demand.purpose}</p>
          </div>
        </Card>

        {/* Score */}
        {score && (
          <Card title="Score de crédit">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Score</p>
                <div className="text-5xl font-bold text-primary-600">{score.score_value}</div>
                <p className="text-sm text-gray-500 mt-1">/1000</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Niveau de risque</p>
                <p className="text-2xl font-semibold">{score.risk_level_display}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Recommandation IA</p>
                <p className="text-lg font-medium">{score.ai_recommendation_display}</p>
              </div>
            </div>

            {/* Facteurs positifs et négatifs */}
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div>
                <h4 className="font-semibold text-green-700 mb-3">✓ Facteurs positifs</h4>
                <ul className="space-y-2">
                  {score.factors_positive.map((factor, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      • {factor.factor} <span className="text-green-600 font-medium">({factor.impact > 0 ? '+' : ''}{factor.impact})</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-red-700 mb-3">⚠ Facteurs négatifs</h4>
                <ul className="space-y-2">
                  {score.factors_negative.map((factor, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      • {factor.factor} <span className="text-red-600 font-medium">({factor.impact})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Documents */}
        <Card title="Documents">
          {demand.documents && demand.documents.length > 0 ? (
            <div className="space-y-3">
              {demand.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium text-sm">{doc.original_filename}</p>
                      <p className="text-xs text-gray-500">{doc.document_type}</p>
                    </div>
                  </div>
                  <a href={doc.file} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700 text-sm">
                    Télécharger
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-4">Aucun document uploadé</p>
          )}

          {demand.status === 'DRAFT' && (
            <div className="mt-4">
              <label className="btn btn-secondary cursor-pointer">
                <Upload className="w-5 h-5" />
                {uploading ? 'Upload en cours...' : 'Ajouter un document'}
                <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
              </label>
            </div>
          )}
        </Card>

        {/* Actions */}
        {demand.status === 'DRAFT' && (
          <Card>
            <div className="flex justify-between items-center">
              <p className="text-gray-600">Votre demande est prête à être soumise</p>
              <Button onClick={handleSubmit} loading={submitting} variant="primary">
                <Send className="w-5 h-5" />
                Soumettre la demande
              </Button>
            </div>
          </Card>
        )}

        {demand.decision_comment && (
          <Card title="Commentaire de décision">
            <p className="text-gray-700">{demand.decision_comment}</p>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default DemandDetail;