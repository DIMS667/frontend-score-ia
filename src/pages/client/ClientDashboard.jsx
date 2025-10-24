// ClientDashboard.jsx - SIMPLIFIÉ : KPIs + Actions rapides + Demandes récentes SEULEMENT
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { reportService } from '../../services/reportService';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { 
  FileText, Clock, CheckCircle, XCircle, PlusCircle, 
  ArrowRight, Eye, Phone, Mail, HelpCircle 
} from 'lucide-react';

const ClientDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentDemands, setRecentDemands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsData, demandsData] = await Promise.all([
        reportService.getDashboardStats(),
        demandService.getAllDemands({ 
          ordering: '-created_at', 
          page_size: 3  // SEULEMENT 3 demandes récentes
        }),
      ]);

      setStats(statsData);
      setRecentDemands(demandsData.results || demandsData);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Chargement de votre dashboard..." />
      </Layout>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING_ANALYST':
        return <Clock className="w-5 h-5 text-orange-600" />;
      case 'APPROVED':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'REJECTED':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header avec action principale */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mon Dashboard</h1>
            <p className="text-gray-600 mt-1">Suivi de vos demandes de crédit</p>
          </div>
          <Link to="/client/demands/new">
            <button className="btn btn-primary flex items-center gap-2 px-6 py-3">
              <PlusCircle className="w-5 h-5" />
              Nouvelle demande
            </button>
          </Link>
        </div>

        {/* KPIs principaux */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-blue-200 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-700" />
              </div>
              <p className="text-2xl font-bold text-blue-900">{stats?.total_demands || 0}</p>
              <p className="text-sm text-blue-700 font-medium">Total demandes</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-orange-200 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-700" />
              </div>
              <p className="text-2xl font-bold text-orange-900">{stats?.pending || 0}</p>
              <p className="text-sm text-orange-700 font-medium">En attente</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-green-200 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-700" />
              </div>
              <p className="text-2xl font-bold text-green-900">{stats?.approved || 0}</p>
              <p className="text-sm text-green-700 font-medium">Approuvées</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-red-200 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-700" />
              </div>
              <p className="text-2xl font-bold text-red-900">{stats?.rejected || 0}</p>
              <p className="text-sm text-red-700 font-medium">Rejetées</p>
            </div>
          </Card>
        </div>

        {/* Montant total approuvé (si existant) */}
        {stats?.total_approved_amount > 0 && (
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <div className="text-center py-6">
              <CheckCircle className="w-16 h-16 text-green-100 mx-auto mb-4" />
              <p className="text-green-100 text-sm font-medium mb-2">Montant total approuvé</p>
              <p className="text-4xl font-bold">
                {formatCurrency(stats.total_approved_amount)}
              </p>
              <p className="text-green-100 text-sm mt-2">Félicitations pour vos crédits approuvés !</p>
            </div>
          </Card>
        )}

        {/* Actions rapides */}
        <Card title="Actions rapides">
          <div className="grid md:grid-cols-2 gap-4">
            <Link to="/client/demands/new" className="group">
              <div className="flex items-center gap-4 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                <div className="w-12 h-12 bg-primary-200 rounded-lg flex items-center justify-center">
                  <PlusCircle className="w-6 h-6 text-primary-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Nouvelle demande</p>
                  <p className="text-sm text-gray-600">Démarrer une demande de crédit</p>
                </div>
                <ArrowRight className="w-5 h-5 text-primary-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link to="/client/demands" className="group">
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <div className="w-12 h-12 bg-blue-200 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-blue-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Toutes mes demandes</p>
                  <p className="text-sm text-gray-600">Voir l'historique complet</p>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </Card>

        {/* 3 demandes récentes SEULEMENT */}
        <Card 
          title="Vos demandes récentes" 
          actions={
            recentDemands.length > 0 && (
              <Link to="/client/demands">
                <button className="btn btn-outline btn-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Voir toutes ({stats?.total_demands || 0})
                </button>
              </Link>
            )
          }
        >
          {recentDemands.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-4">Aucune demande pour le moment</p>
              <p className="text-sm text-gray-500 mb-6">Commencez par créer votre première demande de crédit</p>
              <Link to="/client/demands/new">
                <button className="btn btn-primary">
                  <PlusCircle className="w-5 h-5" />
                  Créer ma première demande
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDemands.map((demand) => (
                <div key={demand.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    {getStatusIcon(demand.status)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-medium">#{demand.id}</span>
                      <span className="text-sm text-gray-600">•</span>
                      <span className="text-sm font-medium">{demand.credit_type_display}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(demand.amount)} • {demand.duration_months} mois
                    </p>
                  </div>

                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${DEMAND_STATUS_COLORS[demand.status]}`}>
                      {DEMAND_STATUS_LABELS[demand.status]}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(demand.created_at)}</p>
                  </div>

                  <Link to={`/client/demands/${demand.id}`}>
                    <button className="btn btn-primary btn-sm">
                      Détails
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Support & Contact */}
        <Card title="Besoin d'aide ?" className="bg-gradient-to-br from-gray-50 to-gray-100">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Appelez-nous</p>
                <p className="text-sm text-gray-600">+237 6XX XX XX XX</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Email</p>
                <p className="text-sm text-gray-600">support@creditbank.cm</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Horaires</p>
                <p className="text-sm text-gray-600">Lun-Ven 8h-17h</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default ClientDashboard;