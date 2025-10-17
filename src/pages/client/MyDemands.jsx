// MyDemands.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import demandService from '../../services/demandService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { DEMAND_STATUS_LABELS, DEMAND_STATUS_COLORS } from '../../utils/constants';
import { FileText, Search } from 'lucide-react';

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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mes demandes</h1>
            <p className="text-gray-600 mt-1">Suivez l'état de vos demandes de crédit</p>
          </div>
          <Link to="/client/demands/new">
            <button className="btn btn-primary">Nouvelle demande</button>
          </Link>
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
              <option value="DRAFT">Brouillon</option>
              <option value="SUBMITTED">Soumise</option>
              <option value="PENDING_ANALYST">En attente</option>
              <option value="APPROVED">Approuvée</option>
              <option value="REJECTED">Rejetée</option>
            </select>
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
                    <tr key={demand.id}>
                      <td className="font-mono">#{demand.id}</td>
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
                          <button className="text-primary-600 hover:text-primary-700 font-medium">
                            Détails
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
      </div>
    </Layout>
  );
};

export default MyDemands;