// Reports.jsx - Avec Graphiques Recharts - VERSION COMPLÈTE
import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import { reportService } from '../../services/reportService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileText, Download, PieChart, TrendingUp, AlertTriangle, BarChart, Activity } from 'lucide-react';

// Import Recharts
import {
  LineChart, Line, AreaChart, Area, PieChart as RechartsPieChart, Cell, Pie,
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState([]);
  const [chartsData, setChartsData] = useState({
    portfolio: null,
    performance: null,
    risk: null,
    compliance: null,
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchReports();
    loadChartsData();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await reportService.getAllReports();
      setReports(data.results || data);
    } catch (error) {
      console.error('Erreur chargement rapports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChartsData = async () => {
    try {
      const [portfolio, performance, risk, compliance] = await Promise.all([
        reportService.getPortfolioData(dateRange.start_date, dateRange.end_date),
        reportService.getPerformanceData(dateRange.start_date, dateRange.end_date),
        reportService.getRiskData(dateRange.start_date, dateRange.end_date),
        reportService.getComplianceData(dateRange.start_date, dateRange.end_date),
      ]);

      setChartsData({ portfolio, performance, risk, compliance });
    } catch (error) {
      console.error('Erreur chargement données graphiques:', error);
      setMessage({ type: 'error', text: 'Erreur lors du chargement des données graphiques' });
    }
  };

  const handleGenerateReport = async (reportType) => {
    if (!dateRange.start_date || !dateRange.end_date) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner une période' });
      return;
    }

    setGenerating(true);
    setMessage({ type: '', text: '' });

    try {
      await reportService.generateReport(reportType, dateRange.start_date, dateRange.end_date);
      setMessage({ type: 'success', text: 'Rapport généré avec succès' });
      fetchReports();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la génération' });
    } finally {
      setGenerating(false);
    }
  };

  const handleDateChange = () => {
    loadChartsData();
  };

  // Ajout de la fonction handleDownloadReport
  const handleDownloadReport = (report) => {
    if (report.file) {
      // Si le rapport a un fichier PDF/Excel
      window.open(report.file, '_blank');
    } else {
      // Télécharger les données JSON
      const dataStr = JSON.stringify(report.data, null, 2);
      const dataBlob = new Blob([dataStr], {type: 'application/json'});
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${report.name}.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  // Couleurs pour les graphiques
  const COLORS = {
    primary: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#6366F1',
    purple: '#8B5CF6',
  };

  const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const reportTypes = [
    {
      type: 'portfolio',
      title: 'Rapport Portefeuille',
      description: 'Vue d\'ensemble du portefeuille de crédits',
      icon: PieChart,
      color: 'blue',
    },
    {
      type: 'performance',
      title: 'Rapport Performance',
      description: 'Analyse des performances et délais de traitement',
      icon: TrendingUp,
      color: 'green',
    },
    {
      type: 'risk',
      title: 'Rapport Risque',
      description: 'Exposition aux risques et concentration sectorielle',
      icon: AlertTriangle,
      color: 'red',
    },
    {
      type: 'compliance',
      title: 'Rapport Conformité',
      description: 'Conformité réglementaire COBAC/BEAC',
      icon: FileText,
      color: 'purple',
    },
  ];

  const tabs = [
    { id: 'overview', name: 'Vue d\'ensemble', icon: Activity },
    { id: 'portfolio', name: 'Portefeuille', icon: PieChart },
    { id: 'performance', name: 'Performance', icon: TrendingUp },
    { id: 'risk', name: 'Risque', icon: AlertTriangle },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Rapports & Analytics</h1>
            <p className="text-gray-600 mt-1">Analyse complète de votre portefeuille de crédits</p>
          </div>
          <Button onClick={handleDateChange} variant="secondary">
            <Activity className="w-5 h-5" />
            Actualiser les données
          </Button>
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        {/* Sélection période */}
        <Card title="Période d'analyse">
          <div className="grid md:grid-cols-3 gap-4 items-end">
            <Input
              label="Date de début"
              type="date"
              value={dateRange.start_date}
              onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
            />
            <Input
              label="Date de fin"
              type="date"
              value={dateRange.end_date}
              onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
            />
            <Button onClick={handleDateChange} variant="primary">
              Appliquer
            </Button>
          </div>
        </Card>

        {/* Onglets */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Vue d'ensemble */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPIs principaux */}
            {chartsData.portfolio && (
              <div className="grid md:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                  <div className="text-center">
                    <PieChart className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Total Demandes</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {chartsData.portfolio.summary.total_demands}
                    </p>
                  </div>
                </Card>
                
                <Card className="bg-gradient-to-br from-green-50 to-green-100">
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Taux Approbation</p>
                    <p className="text-2xl font-bold text-green-600">
                      {chartsData.portfolio.summary.approval_rate}%
                    </p>
                  </div>
                </Card>
                
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                  <div className="text-center">
                    <BarChart className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Montant Total</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(chartsData.portfolio.summary.total_amount)}
                    </p>
                  </div>
                </Card>
                
                <Card className="bg-gradient-to-br from-orange-50 to-orange-100">
                  <div className="text-center">
                    <AlertTriangle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Montant Moyen</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatCurrency(chartsData.portfolio.summary.avg_amount)}
                    </p>
                  </div>
                </Card>
              </div>
            )}

            {/* Évolution mensuelle */}
            {chartsData.portfolio?.monthly_evolution && (
              <Card title="Évolution des demandes">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartsData.portfolio.monthly_evolution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'count' ? value : formatCurrency(value),
                        name === 'count' ? 'Nombre' : 'Montant'
                      ]}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke={COLORS.primary} 
                      fill={COLORS.primary} 
                      fillOpacity={0.3}
                      name="Nombre de demandes"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke={COLORS.success} 
                      fill={COLORS.success} 
                      fillOpacity={0.3}
                      name="Montant (FCFA)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            )}

            {/* Types de rapports disponibles */}
            <div className="grid md:grid-cols-2 gap-6">
              {reportTypes.map((report) => {
                const Icon = report.icon;
                return (
                  <Card key={report.type}>
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 bg-${report.color}-100 rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-6 h-6 text-${report.color}-600`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{report.title}</h3>
                        <p className="text-sm text-gray-600 mb-4">{report.description}</p>
                        <Button
                          onClick={() => handleGenerateReport(report.type)}
                          loading={generating}
                          size="sm"
                        >
                          <FileText className="w-4 h-4" />
                          Générer
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Onglet Portefeuille */}
        {activeTab === 'portfolio' && chartsData.portfolio && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Répartition par statut */}
              <Card title="Répartition par statut">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Tooltip formatter={(value) => value} />
                    <Legend />
                    <Pie 
                      data={chartsData.portfolio.by_status} 
                      dataKey="count" 
                      nameKey="status"
                      cx="50%" 
                      cy="50%" 
                      outerRadius={80}
                    >
                      {chartsData.portfolio.by_status.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </RechartsPieChart>
                </ResponsiveContainer>
              </Card>

              {/* Répartition par type de crédit */}
              <Card title="Répartition par type de crédit">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={chartsData.portfolio.by_type}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="credit_type" />
                    <YAxis />
                    <Tooltip formatter={(value) => value} />
                    <Legend />
                    <Bar dataKey="count" fill={COLORS.primary} name="Nombre" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </div>
        )}

        {/* Onglet Performance */}
        {activeTab === 'performance' && chartsData.performance && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Distribution des scores */}
              <Card title="Distribution des scores de crédit">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={chartsData.performance.scoring.score_ranges}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill={COLORS.success} name="Nombre de demandes" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Card>

              {/* Répartition par niveau de risque */}
              <Card title="Répartition par niveau de risque">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Tooltip />
                    <Legend />
                    <Pie 
                      data={Object.entries(chartsData.performance.scoring.distribution).map(([key, value]) => ({
                        name: key.replace('_', ' ').toUpperCase(),
                        value: value
                      }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%" 
                      cy="50%" 
                      outerRadius={80}
                    >
                      {Object.entries(chartsData.performance.scoring.distribution).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </RechartsPieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Métriques de performance */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-center">
                  <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Délai moyen traitement</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {chartsData.performance.processing.avg_processing_days} jours
                  </p>
                </div>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-center">
                  <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Score moyen</p>
                  <p className="text-2xl font-bold text-green-600">
                    {chartsData.performance.scoring.avg_score}/1000
                  </p>
                </div>
              </Card>
              
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
                <div className="text-center">
                  <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Dossiers traités</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {chartsData.performance.processing.total_processed}
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Onglet Risque */}
        {activeTab === 'risk' && chartsData.risk && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Exposition par niveau de risque */}
              <Card title="Exposition par niveau de risque">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart 
                    data={Object.entries(chartsData.risk.risk_exposure).map(([key, value]) => ({
                      level: key.replace('_', ' '),
                      amount: value.amount,
                      count: value.count
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="level" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [
                      name === 'amount' ? formatCurrency(value) : value,
                      name === 'amount' ? 'Montant' : 'Nombre'
                    ]} />
                    <Legend />
                    <Bar dataKey="amount" fill={COLORS.danger} name="Montant exposé" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Card>

              {/* Concentration sectorielle */}
              <Card title="Concentration sectorielle (Top 5)">
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={chartsData.risk.sector_concentration.slice(0, 5)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="sector" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="amount" fill={COLORS.warning} name="Montant" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Indicateur de risque global */}
            <Card title="Indicateurs de risque">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="text-center p-6 bg-red-50 rounded-lg">
                  <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 mb-2">Taux d'endettement moyen</p>
                  <p className="text-3xl font-bold text-red-600">
                    {chartsData.risk.avg_debt_ratio.toFixed(1)}%
                  </p>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold">Répartition des risques</h4>
                  {Object.entries(chartsData.risk.risk_exposure).map(([level, data]) => (
                    <div key={level} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium">{level.replace('_', ' ')}</span>
                      <div className="text-right">
                        <p className="font-semibold">{data.count} demandes</p>
                        <p className="text-sm text-gray-600">{formatCurrency(data.amount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Liste des rapports générés */}
        <Card title="Rapports générés récemment">
          {loading ? (
            <Loader />
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Aucun rapport généré</p>
              <p className="text-sm text-gray-500 mt-2">
                Générez votre premier rapport en utilisant les boutons ci-dessus
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.slice(0, 5).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium">{report.name}</p>
                      <p className="text-xs text-gray-600">
                        Période : {formatDate(report.period_start)} - {formatDate(report.period_end)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Généré le {formatDate(report.generated_at)} par {report.generated_by_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      report.report_type === 'PORTFOLIO' ? 'bg-blue-100 text-blue-800' :
                      report.report_type === 'PERFORMANCE' ? 'bg-green-100 text-green-800' :
                      report.report_type === 'RISK' ? 'bg-red-100 text-red-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {report.report_type_display}
                    </span>
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => handleDownloadReport(report)}
                    >
                      <Download className="w-4 h-4" />
                      Télécharger
                    </Button>
                  </div>
                </div>
              ))}
              
              {reports.length > 5 && (
                <div className="text-center pt-4">
                  <Button variant="secondary" size="sm">
                    Voir tous les rapports ({reports.length})
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Reports;