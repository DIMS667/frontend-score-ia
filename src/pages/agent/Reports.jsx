// Reports.jsx
import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import { reportService } from '../../services/reportService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileText, Download, PieChart, TrendingUp, AlertTriangle } from 'lucide-react';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchReports();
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

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rapports & Analytics</h1>
          <p className="text-gray-600 mt-1">Générez des rapports détaillés sur votre portefeuille</p>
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
          <div className="grid md:grid-cols-2 gap-4">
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
          </div>
        </Card>

        {/* Types de rapports */}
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

        {/* Liste des rapports générés */}
        <Card title="Rapports générés">
          {loading ? (
            <Loader />
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Aucun rapport généré</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="font-medium">{report.name}</p>
                      <p className="text-xs text-gray-600">
                        Période : {formatDate(report.period_start)} - {formatDate(report.period_end)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Généré le {formatDate(report.generated_at)}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="secondary">
                    <Download className="w-4 h-4" />
                    Télécharger
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Reports;