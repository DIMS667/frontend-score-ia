import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { Search, Filter, FileText } from 'lucide-react';

const DemandsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    fetchDemands();
  }, []);

  const fetchDemands = async () => {
    try {
      const params = { ordering: '-created_at' };
      if (filterStatus) params.status = filterStatus;
      
      const data = await demandService.getAllDemands(params);
      setDemands(data.results || data);
    } catch (error) {
      console.error('Erreur chargement demandes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDemands = demands.filter(demand => {
    const matchesSearch = 
      demand.id.toString().includes(searchTerm) ||
      demand.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      demand.credit_type_display?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !filterStatus || demand.status === filterStatus;
    const matchesType = !filterType || demand.credit_type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleStatusFilter = (status) => {
    setFilterStatus(status);
    if (status) {
      setSearchParams({ status });
    } else {
      setSearchParams({});
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Chargement des demandes..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Demandes de crédit</h1>
          <p className="text-gray-600 mt-1">Gérer toutes les demandes de crédit</p>
        </div>

        {/* Filtres rapides */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleStatusFilter('')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              !filterStatus
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Toutes ({demands.length})
          </button>
          <button
            onClick={() => handleStatusFilter('PENDING_ANALYST')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'PENDING_ANALYST'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            En attente ({demands.filter(d => d.status === 'PENDING_ANALYST').length})
          </button>
          <button
            onClick={() => handleStatusFilter('APPROVED')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'APPROVED'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Approuvées ({demands.filter(d => d.status === 'APPROVED').length})
          </button>
          <button
            onClick={() => handleStatusFilter('REJECTED')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === 'REJECTED'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Rejetées ({demands.filter(d => d.status === 'REJECTED').length})
          </button>
        </div>

        {/* Filtres avancés */}
        <Card>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par ID, client, type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input"
            >
              <option value="">Tous les types</option>
              <option value="CONSUMPTION">Consommation</option>
              <option value="REAL_ESTATE">Immobilier</option>
              <option value="AUTO">Automobile</option>
              <option value="BUSINESS">Professionnel</option>
            </select>

            <button
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('');
                setFilterType('');
                setSearchParams({});
              }}
              className="btn btn-secondary"
            >
              <Filter className="w-5 h-5" />
              Réinitialiser
            </button>
          </div>
        </Card>

        {/* Liste des demandes */}
        <Card>
          {filteredDemands.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Aucune demande trouvée</p>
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
                    <th>Durée</th>
                    <th>Score</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDemands.map((demand) => (
                    <tr key={demand.id} className="hover:bg-gray-50">
                      <td className="font-mono">#{demand.id}</td>
                      <td className="font-medium">{demand.client_name}</td>
                      <td className="text-sm">{demand.credit_type_display}</td>
                      <td className="font-semibold">{formatCurrency(demand.amount)}</td>
                      <td>{demand.duration_months}m</td>
                      <td>
                        {demand.score ? (
                          <span className={`font-bold ${
                            demand.score >= 700 ? 'text-green-600' :
                            demand.score >= 500 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {demand.score}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-sm">En attente</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]}`}>
                          {DEMAND_STATUS_LABELS[demand.status]}
                        </span>
                      </td>
                      <td className="text-sm text-gray-600">
                        {formatDate(demand.submitted_at || demand.created_at)}
                      </td>
                      <td>
                        <Link to={`/agent/demands/${demand.id}`}>
                          <button className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                            {demand.status === 'PENDING_ANALYST' ? 'Examiner' : 'Voir détails'}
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

        {/* Statistiques */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-blue-50">
            <div className="text-center">
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-blue-600">{filteredDemands.length}</p>
            </div>
          </Card>
          <Card className="bg-orange-50">
            <div className="text-center">
              <p className="text-sm text-gray-600">En attente</p>
              <p className="text-2xl font-bold text-orange-600">
                {filteredDemands.filter(d => d.status === 'PENDING_ANALYST').length}
              </p>
            </div>
          </Card>
          <Card className="bg-green-50">
            <div className="text-center">
              <p className="text-sm text-gray-600">Approuvées</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredDemands.filter(d => d.status === 'APPROVED').length}
              </p>
            </div>
          </Card>
          <Card className="bg-red-50">
            <div className="text-center">
              <p className="text-sm text-gray-600">Rejetées</p>
              <p className="text-2xl font-bold text-red-600">
                {filteredDemands.filter(d => d.status === 'REJECTED').length}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default DemandsList;