// AgentDashboard.jsx - SIMPLIFIÉ avec import corrigé
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { reportService } from '../../services/reportService';
import demandService from '../../services/demandService'; // Import par défaut - CORRIGÉ
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS } from '../../utils/constants';
import { 
  FileText, Clock, CheckCircle, TrendingUp, AlertCircle, 
  Users, BarChart, ArrowRight, Eye 
} from 'lucide-react';

const AgentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [urgentDemands, setUrgentDemands] = useState([]);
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
          page_size: 3
        }),
        reportService.getRecentActivity(5),
      ]);

      setStats(statsData);
      setUrgentDemands(demandsData.results || demandsData);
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
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Agent</h1>
          <p className="text-gray-600 mt-1">Vue d'ensemble et actions prioritaires</p>
        </div>

        {/* KPIs principaux */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 font-medium">Total demandes</p>
                <p className="text-3xl font-bold text-blue-900">{stats?.total_demands || 0}</p>
                <p className="text-xs text-blue-600 mt-1">Toutes périodes</p>
              </div>
              <div className="w-14 h-14 bg-blue-200 rounded-xl flex items-center justify-center">
                <FileText className="w-7 h-7 text-blue-700" />
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-700 font-medium">En attente</p>
                <p className="text-3xl font-bold text-orange-900">{stats?.pending_review || 0}</p>
                <p className="text-xs text-orange-600 mt-1">À traiter</p>
              </div>
              <div className="w-14 h-14 bg-orange-200 rounded-xl flex items-center justify-center">
                <Clock className="w-7 h-7 text-orange-700" />
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700 font-medium">Approuvées (mois)</p>
                <p className="text-3xl font-bold text-green-900">{stats?.approved_month || 0}</p>
                <p className="text-xs text-green-600 mt-1">Ce mois-ci</p>
              </div>
              <div className="w-14 h-14 bg-green-200 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-green-700" />
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-700 font-medium">Score moyen</p>
                <p className="text-3xl font-bold text-purple-900">{Math.round(stats?.avg_score || 0)}</p>
                <p className="text-xs text-purple-600 mt-1">/1000</p>
              </div>
              <div className="w-14 h-14 bg-purple-200 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-purple-700" />
              </div>
            </div>
          </Card>
        </div>

        {/* Actions rapides */}
        <Card title="Actions rapides">
          <div className="grid md:grid-cols-3 gap-4">
            <Link to="/agent/demands?status=PENDING_ANALYST" className="group">
              <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <div className="w-12 h-12 bg-orange-200 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-orange-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Demandes urgentes</p>
                  <p className="text-sm text-gray-600">{stats?.pending_review || 0} en attente</p>
                </div>
                <ArrowRight className="w-5 h-5 text-orange-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link to="/agent/reports" className="group">
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <div className="w-12 h-12 bg-blue-200 rounded-lg flex items-center justify-center">
                  <BarChart className="w-6 h-6 text-blue-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Rapports</p>
                  <p className="text-sm text-gray-600">Analytics & exports</p>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link to="/agent/demands" className="group">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                <div className="w-12 h-12 bg-green-200 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-700" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Toutes les demandes</p>
                  <p className="text-sm text-gray-600">{stats?.total_demands || 0} au total</p>
                </div>
                <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </Card>

        {/* 3 demandes prioritaires SEULEMENT */}
        <Card 
          title="Demandes prioritaires" 
          actions={
            <Link to="/agent/demands?status=PENDING_ANALYST">
              <button className="btn btn-outline btn-sm flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Voir toutes ({stats?.pending_review || 0})
              </button>
            </Link>
          }
        >
          {urgentDemands.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">Aucune demande urgente</p>
              <p className="text-sm text-gray-500">Toutes les demandes ont été traitées</p>
            </div>
          ) : (
            <div className="space-y-3">
              {urgentDemands.map((demand) => (
                <div key={demand.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-medium">#{demand.id}</span>
                      <span className="text-sm text-gray-600">•</span>
                      <span className="text-sm font-medium">{demand.client_name || 'Client'}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {demand.credit_type_display} • {formatCurrency(demand.amount)}
                    </p>
                  </div>

                  <div className="text-right">
                    {demand.score ? (
                      <div className={`text-sm font-bold px-2 py-1 rounded ${
                        demand.score >= 700 ? 'bg-green-100 text-green-700' :
                        demand.score >= 500 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {demand.score}
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400">Score en calcul</div>
                    )}
                    <p className="text-xs text-gray-500 mt-1">{formatDate(demand.created_at)}</p>
                  </div>

                  <Link to={`/agent/demands/${demand.id}`}>
                    <button className="btn btn-primary btn-sm">
                      Examiner
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Activité récente (5 seulement) */}
        <Card title="Activité récente">
          {recentActivity.length === 0 ? (
            <p className="text-center text-gray-600 py-6">Aucune activité récente</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-primary-600" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      Demande #{activity.id} • {activity.action}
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

        {/* KPIs additionnels compacts */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <div className="text-center py-3">
              <p className="text-blue-100 text-sm">Montant en attente</p>
              <p className="text-2xl font-bold">
                {formatCurrency(stats?.total_amount_pending || 0)}
              </p>
            </div>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <div className="text-center py-3">
              <p className="text-green-100 text-sm">Approuvées cette semaine</p>
              <p className="text-2xl font-bold">
                {stats?.approved_week || 0}
              </p>
            </div>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <div className="text-center py-3">
              <p className="text-purple-100 text-sm">Approuvées aujourd'hui</p>
              <p className="text-2xl font-bold">
                {stats?.approved_today || 0}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default AgentDashboard;