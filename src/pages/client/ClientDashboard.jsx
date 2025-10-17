import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Loader } from '../../components/common/Loader';
import { reportService } from '../../services/reportService';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { FileText, Clock, CheckCircle, XCircle, PlusCircle } from 'lucide-react';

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
        demandService.getAllDemands({ ordering: '-created_at', page_size: 5 }),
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
        <Loader size="lg" text="Chargement du dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Vue d'ensemble de vos demandes de crédit</p>
          </div>
          <Link to="/client/demands/new">
            <button className="btn btn-primary flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              Nouvelle demande
            </button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total demandes</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_demands || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.pending || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approuvées</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.approved || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejetées</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.rejected || 0}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Montant total approuvé */}
        {stats?.total_approved_amount > 0 && (
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <div className="text-center py-4">
              <p className="text-sm text-green-700 font-medium">Montant total approuvé</p>
              <p className="text-3xl font-bold text-green-900 mt-2">
                {formatCurrency(stats.total_approved_amount)}
              </p>
            </div>
          </Card>
        )}

        {/* Demandes récentes */}
        <Card title="Demandes récentes">
          {recentDemands.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Aucune demande pour le moment</p>
              <Link to="/client/demands/new">
                <button className="btn btn-primary">
                  Créer votre première demande
                </button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Durée</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDemands.map((demand) => (
                    <tr key={demand.id}>
                      <td className="font-mono text-sm">#{demand.id}</td>
                      <td>{demand.credit_type_display}</td>
                      <td className="font-semibold">{formatCurrency(demand.amount)}</td>
                      <td>{demand.duration_months} mois</td>
                      <td>
                        <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]}`}>
                          {DEMAND_STATUS_LABELS[demand.status]}
                        </span>
                      </td>
                      <td className="text-sm text-gray-600">{formatDate(demand.created_at)}</td>
                      <td>
                        <Link to={`/client/demands/${demand.id}`}>
                          <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                            Voir détails
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Actions rapides */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
            <div className="space-y-3">
              <Link to="/client/demands/new">
                <button className="w-full btn btn-outline flex items-center justify-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  Nouvelle demande de crédit
                </button>
              </Link>
              <Link to="/client/demands">
                <button className="w-full btn btn-secondary flex items-center justify-center gap-2">
                  <FileText className="w-5 h-5" />
                  Voir toutes mes demandes
                </button>
              </Link>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold mb-4">Besoin d'aide ?</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <p>📞 Contactez-nous au : +237 6XX XX XX XX</p>
              <p>📧 Email : support@creditbank.cm</p>
              <p>🕐 Horaires : Lun-Ven 8h-17h</p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ClientDashboard;