import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { reportService } from '../../services/reportService';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { FileText, Clock, CheckCircle, TrendingUp, AlertCircle, Users } from 'lucide-react';

const AgentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingDemands, setPendingDemands] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsData, demandsData, activityData] = await Promise.all([
        reportService.getDashboardStats(),
        demandService.getAllDemands({ 
          status: 'PENDING_ANALYST',
          ordering: '-created_at',
          page_size: 5 
        }),
        reportService.getRecentActivity(10),
      ]);

      setStats(statsData);
      setPendingDemands(demandsData.results || demandsData);
      setRecentActivity(activityData);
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Agent</h1>
          <p className="text-gray-600 mt-1">Vue d'ensemble des demandes de crédit</p>
        </div>

        {/* Stats principales */}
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
                <p className="text-2xl font-bold text-orange-600">{stats?.pending_review || 0}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approuvées ce mois</p>
                <p className="text-2xl font-bold text-green-600">{stats?.approved_month || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Score moyen</p>
                <p className="text-2xl font-bold text-primary-600">{Math.round(stats?.avg_score || 0)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Montants */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-center py-2">
              <p className="text-sm text-blue-700 font-medium">Montant en attente</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">
                {formatCurrency(stats?.total_amount_pending || 0)}
              </p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-center py-2">
              <p className="text-sm text-green-700 font-medium">Approuvées cette semaine</p>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {stats?.approved_week || 0}
              </p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="text-center py-2">
              <p className="text-sm text-purple-700 font-medium">Approuvées aujourd'hui</p>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                {stats?.approved_today || 0}
              </p>
            </div>
          </Card>
        </div>

        {/* Demandes en attente */}
        <Card title="Demandes en attente de traitement" actions={
          <Link to="/agent/demands?status=PENDING_ANALYST">
            <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Voir tout
            </button>
          </Link>
        }>
          {pendingDemands.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
              <p className="text-gray-600">Aucune demande en attente</p>
              <p className="text-sm text-gray-500 mt-2">Toutes les demandes ont été traitées</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Score</th>
                    <th>Date soumission</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingDemands.map((demand) => (
                    <tr key={demand.id}>
                      <td className="font-mono">#{demand.id}</td>
                      <td>{demand.client?.first_name} {demand.client?.last_name}</td>
                      <td>{demand.credit_type_display}</td>
                      <td className="font-semibold">{formatCurrency(demand.amount)}</td>
                      <td>
                        {demand.score ? (
                          <span className={`font-bold ${
                            demand.score.score_value >= 700 ? 'text-green-600' :
                            demand.score.score_value >= 500 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {demand.score.score_value}
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="text-sm text-gray-600">{formatDate(demand.submitted_at)}</td>
                      <td>
                        <Link to={`/agent/demands/${demand.id}`}>
                          <button className="btn btn-primary btn-sm">
                            Examiner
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

        {/* Activité récente */}
        <Card title="Activité récente">
          {recentActivity.length === 0 ? (
            <p className="text-center text-gray-600 py-8">Aucune activité récente</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity, idx) => (
                <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      Demande #{activity.id} - {activity.action}
                    </p>
                    <p className="text-xs text-gray-600">
                      {activity.client} • {formatCurrency(activity.amount)}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatDate(activity.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Actions rapides */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <Link to="/agent/demands?status=PENDING_ANALYST">
              <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <AlertCircle className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="font-semibold text-gray-900">Demandes urgentes</p>
                  <p className="text-sm text-gray-600">{stats?.pending_review || 0} en attente</p>
                </div>
              </div>
            </Link>
          </Card>

          <Card>
            <Link to="/agent/reports">
              <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <FileText className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-900">Rapports</p>
                  <p className="text-sm text-gray-600">Générer des rapports</p>
                </div>
              </div>
            </Link>
          </Card>

          <Card>
            <Link to="/agent/demands">
              <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <Users className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-semibold text-gray-900">Toutes les demandes</p>
                  <p className="text-sm text-gray-600">{stats?.total_demands || 0} au total</p>
                </div>
              </div>
            </Link>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default AgentDashboard;