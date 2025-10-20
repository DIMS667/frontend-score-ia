// MyDemands.jsx - STATUTS CORRIGÉS
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { FileText, Search, Plus, Clock, CheckCircle, XCircle, X } from 'lucide-react';

const MyDemands = () => {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchDemands();
  }, []);

  const fetchDemands = async () => {
    try {
      const data = await demandService.getAllDemands({ ordering: '-created_at' });
      setDemands(data.results || data);
    } catch (error) {
      console.error('Erreur chargement demandes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDemands = demands.filter(demand => {
    const matchesSearch = demand.id.toString().includes(searchTerm) || 
                         demand.credit_type_display.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || demand.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING_ANALYST':
        return <Clock className="w-4 h-4" />;
      case 'APPROVED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      case 'CANCELLED':
        return <X className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusSummary = () => {
    const pending = demands.filter(d => d.status === 'PENDING_ANALYST').length;
    const approved = demands.filter(d => d.status === 'APPROVED').length;
    const rejected = demands.filter(d => d.status === 'REJECTED').length;
    const cancelled = demands.filter(d => d.status === 'CANCELLED').length;
    
    return { pending, approved, rejected, cancelled };
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Chargement de vos demandes..." />
      </Layout>
    );
  }

  const stats = getStatusSummary();

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mes demandes de crédit</h1>
            <p className="text-gray-600 mt-1">Suivez l'état de vos demandes en temps réel</p>
          </div>
          <Link to="/client/demands/new">
            <button className="btn btn-primary">
              <Plus className="w-5 h-5" />
              Nouvelle demande
            </button>
          </Link>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-orange-600" />
              <span className="text-2xl font-bold text-orange-600">{stats.pending}</span>
            </div>
            <p className="text-sm text-gray-600">En attente</p>
          </Card>
          
          <Card className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-2xl font-bold text-green-600">{stats.approved}</span>
            </div>
            <p className="text-sm text-gray-600">Approuvées</p>
          </Card>
          
          <Card className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span className="text-2xl font-bold text-red-600">{stats.rejected}</span>
            </div>
            <p className="text-sm text-gray-600">Rejetées</p>
          </Card>
          
          <Card className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <X className="w-5 h-5 text-gray-600" />
              <span className="text-2xl font-bold text-gray-600">{stats.cancelled}</span>
            </div>
            <p className="text-sm text-gray-600">Annulées</p>
          </Card>
        </div>

        {/* Filtres */}
        <Card>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par ID ou type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="">Tous les statuts</option>
              <option value="PENDING_ANALYST">En attente d'analyse</option>
              <option value="APPROVED">Approuvées</option>
              <option value="REJECTED">Rejetées</option>
              <option value="CANCELLED">Annulées</option>
            </select>
          </div>
        </Card>

        {/* Liste des demandes */}
        <Card>
          {filteredDemands.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              {demands.length === 0 ? (
                <div>
                  <p className="text-gray-600 mb-4">Vous n'avez encore aucune demande de crédit</p>
                  <Link to="/client/demands/new">
                    <button className="btn btn-primary">
                      <Plus className="w-5 h-5" />
                      Créer ma première demande
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-gray-600">Aucune demande ne correspond à vos critères de recherche</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Version responsive : cartes sur mobile, tableau sur desktop */}
              <div className="hidden lg:block">
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Type</th>
                        <th>Montant</th>
                        <th>Durée</th>
                        <th>Statut</th>
                        <th>Date création</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDemands.map((demand) => (
                        <tr key={demand.id} className="hover:bg-gray-50">
                          <td className="font-mono font-medium">#{demand.id}</td>
                          <td>{demand.credit_type_display}</td>
                          <td className="font-semibold text-primary-600">{formatCurrency(demand.amount)}</td>
                          <td>{demand.duration_months} mois</td>
                          <td>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(demand.status)}
                              <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]}`}>
                                {DEMAND_STATUS_LABELS[demand.status]}
                              </span>
                            </div>
                          </td>
                          <td className="text-sm text-gray-600">{formatDate(demand.created_at)}</td>
                          <td>
                            <Link to={`/client/demands/${demand.id}`}>
                              <button className="text-primary-600 hover:text-primary-700 font-medium">
                                Voir détails
                              </button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Version mobile : cartes */}
              <div className="lg:hidden space-y-4">
                {filteredDemands.map((demand) => (
                  <Card key={demand.id} className="hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">Demande #{demand.id}</h3>
                        <p className="text-sm text-gray-600">{demand.credit_type_display}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(demand.status)}
                        <span className={`badge ${DEMAND_STATUS_COLORS[demand.status]} text-xs`}>
                          {DEMAND_STATUS_LABELS[demand.status]}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500">Montant</p>
                        <p className="font-semibold text-primary-600">{formatCurrency(demand.amount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Durée</p>
                        <p className="font-medium">{demand.duration_months} mois</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-gray-500">{formatDate(demand.created_at)}</p>
                      <Link to={`/client/demands/${demand.id}`}>
                        <button className="btn btn-primary btn-sm">
                          Voir détails
                        </button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default MyDemands;