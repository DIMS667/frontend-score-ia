import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Textarea } from '../../components/common/Textarea';
import ruleService from '../../services/ruleService';
import { Settings, Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';

const RulesManagement = () => {
  const [rules, setRules] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('rules');
  
  // Modals
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // Forms
  const [ruleForm, setRuleForm] = useState({
    name: '',
    rule_type: '',
    credit_type: '',
    threshold_value: '',
    description: '',
    is_active: true,
    priority: 0,
  });

  const [productForm, setProductForm] = useState({
    name: '',
    credit_type: '',
    min_amount: '',
    max_amount: '',
    min_duration_months: '',
    max_duration_months: '',
    base_interest_rate: '',
    min_interest_rate: '',
    max_interest_rate: '',
    min_income_required: '',
    max_debt_ratio: '33',
    min_score_required: '400',
    is_active: true,
    description: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rulesData, productsData] = await Promise.all([
        ruleService.getAllRules(),
        ruleService.getAllProducts(),
      ]);
      setRules(rulesData.results || rulesData);
      setProducts(productsData.results || productsData);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors du chargement' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRule = async () => {
    try {
      if (editingRule) {
        await ruleService.updateRule(editingRule.id, ruleForm);
        setMessage({ type: 'success', text: 'Règle mise à jour' });
      } else {
        await ruleService.createRule(ruleForm);
        setMessage({ type: 'success', text: 'Règle créée' });
      }
      setShowRuleModal(false);
      resetRuleForm();
      fetchData();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    }
  };

  const handleSaveProduct = async () => {
    try {
      if (editingProduct) {
        await ruleService.updateProduct(editingProduct.id, productForm);
        setMessage({ type: 'success', text: 'Produit mis à jour' });
      } else {
        await ruleService.createProduct(productForm);
        setMessage({ type: 'success', text: 'Produit créé' });
      }
      setShowProductModal(false);
      resetProductForm();
      fetchData();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    }
  };

  const handleDeleteRule = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette règle ?')) return;
    
    try {
      await ruleService.deleteRule(id);
      setMessage({ type: 'success', text: 'Règle supprimée' });
      fetchData();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la suppression' });
    }
  };

  const openEditRule = (rule) => {
    setEditingRule(rule);
    setRuleForm(rule);
    setShowRuleModal(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm(product);
    setShowProductModal(true);
  };

  const resetRuleForm = () => {
    setEditingRule(null);
    setRuleForm({
      name: '',
      rule_type: '',
      credit_type: '',
      threshold_value: '',
      description: '',
      is_active: true,
      priority: 0,
    });
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      credit_type: '',
      min_amount: '',
      max_amount: '',
      min_duration_months: '',
      max_duration_months: '',
      base_interest_rate: '',
      min_interest_rate: '',
      max_interest_rate: '',
      min_income_required: '',
      max_debt_ratio: '33',
      min_score_required: '400',
      is_active: true,
      description: '',
    });
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Règles Métier</h1>
            <p className="text-gray-600 mt-1">Configurez les règles et produits de crédit</p>
          </div>
          <Settings className="w-8 h-8 text-gray-400" />
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'rules'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Règles Métier ({rules.length})
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'products'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Produits de Crédit ({products.length})
          </button>
        </div>

        {/* Content */}
        {activeTab === 'rules' && (
          <div className="space-y-6">
            <Card 
              title="Règles Métier" 
              actions={
                <Button onClick={() => { resetRuleForm(); setShowRuleModal(true); }} size="sm">
                  <Plus className="w-4 h-4" />
                  Nouvelle règle
                </Button>
              }
            >
              {rules.length === 0 ? (
                <div className="text-center py-12">
                  <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">Aucune règle configurée</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Type</th>
                        <th>Type crédit</th>
                        <th>Seuil</th>
                        <th>Priorité</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rules.map((rule) => (
                        <tr key={rule.id}>
                          <td className="font-medium">{rule.name}</td>
                          <td className="text-sm">{rule.rule_type_display}</td>
                          <td className="text-sm">{rule.credit_type || 'Tous'}</td>
                          <td className="text-sm">{rule.threshold_value || '-'}</td>
                          <td>{rule.priority}</td>
                          <td>
                            {rule.is_active ? (
                              <span className="badge badge-success flex items-center gap-1 w-fit">
                                <CheckCircle className="w-3 h-3" />
                                Active
                              </span>
                            ) : (
                              <span className="badge badge-danger flex items-center gap-1 w-fit">
                                <XCircle className="w-3 h-3" />
                                Inactive
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={() => openEditRule(rule)}
                                className="text-primary-600 hover:text-primary-700"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteRule(rule.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <Card 
              title="Produits de Crédit" 
              actions={
                <Button onClick={() => { resetProductForm(); setShowProductModal(true); }} size="sm">
                  <Plus className="w-4 h-4" />
                  Nouveau produit
                </Button>
              }
            >
              {products.length === 0 ? (
                <div className="text-center py-12">
                  <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">Aucun produit configuré</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {products.map((product) => (
                    <Card key={product.id}>
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg">{product.name}</h3>
                            <p className="text-sm text-gray-600">{product.credit_type_display}</p>
                          </div>
                          {product.is_active ? (
                            <span className="badge badge-success">Active</span>
                          ) : (
                            <span className="badge badge-danger">Inactive</span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-gray-600">Montant</p>
                            <p className="font-medium">{parseInt(product.min_amount).toLocaleString()} - {parseInt(product.max_amount).toLocaleString()} FCFA</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Durée</p>
                            <p className="font-medium">{product.min_duration_months} - {product.max_duration_months} mois</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Taux de base</p>
                            <p className="font-medium">{product.base_interest_rate}%</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Score min</p>
                            <p className="font-medium">{product.min_score_required}</p>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-gray-200">
                          <Button onClick={() => openEditProduct(product)} size="sm" variant="secondary" className="flex-1">
                            <Edit className="w-4 h-4" />
                            Modifier
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Modal Règle */}
        <Modal
          isOpen={showRuleModal}
          onClose={() => { setShowRuleModal(false); resetRuleForm(); }}
          title={editingRule ? 'Modifier la règle' : 'Nouvelle règle'}
          size="lg"
        >
          <div className="space-y-4">
            <Input
              label="Nom de la règle"
              value={ruleForm.name}
              onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
              required
            />

            <Select
              label="Type de règle"
              value={ruleForm.rule_type}
              onChange={(e) => setRuleForm({ ...ruleForm, rule_type: e.target.value })}
              options={[
                { value: 'ELIGIBILITY', label: 'Éligibilité' },
                { value: 'SCORING_THRESHOLD', label: 'Seuil de scoring' },
                { value: 'AMOUNT_LIMIT', label: 'Limite de montant' },
                { value: 'DURATION_LIMIT', label: 'Limite de durée' },
                { value: 'DEBT_RATIO', label: 'Taux d\'endettement' },
                { value: 'AGE_LIMIT', label: 'Limite d\'âge' },
                { value: 'INCOME_REQUIREMENT', label: 'Revenu minimum' },
              ]}
              required
            />

            <Select
              label="Type de crédit (optionnel)"
              value={ruleForm.credit_type}
              onChange={(e) => setRuleForm({ ...ruleForm, credit_type: e.target.value })}
              options={[
                { value: '', label: 'Tous les types' },
                { value: 'CONSUMPTION', label: 'Consommation' },
                { value: 'REAL_ESTATE', label: 'Immobilier' },
                { value: 'AUTO', label: 'Automobile' },
                { value: 'BUSINESS', label: 'Professionnel' },
              ]}
            />

            <Input
              label="Valeur seuil"
              type="number"
              value={ruleForm.threshold_value}
              onChange={(e) => setRuleForm({ ...ruleForm, threshold_value: e.target.value })}
            />

            <Input
              label="Priorité"
              type="number"
              value={ruleForm.priority}
              onChange={(e) => setRuleForm({ ...ruleForm, priority: e.target.value })}
            />

            <Textarea
              label="Description"
              value={ruleForm.description}
              onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
              rows={3}
            />

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rule_active"
                checked={ruleForm.is_active}
                onChange={(e) => setRuleForm({ ...ruleForm, is_active: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="rule_active" className="text-sm font-medium">
                Règle active
              </label>
            </div>

            <div className="flex gap-4 justify-end pt-4">
              <Button variant="secondary" onClick={() => { setShowRuleModal(false); resetRuleForm(); }}>
                Annuler
              </Button>
              <Button variant="primary" onClick={handleSaveRule}>
                {editingRule ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Modal Produit */}
        <Modal
          isOpen={showProductModal}
          onClose={() => { setShowProductModal(false); resetProductForm(); }}
          title={editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
          size="xl"
        >
          <div className="space-y-4">
            <Input
              label="Nom du produit"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              required
            />

            <Select
              label="Type de crédit"
              value={productForm.credit_type}
              onChange={(e) => setProductForm({ ...productForm, credit_type: e.target.value })}
              options={[
                { value: 'CONSUMPTION', label: 'Crédit à la consommation' },
                { value: 'REAL_ESTATE', label: 'Crédit immobilier' },
                { value: 'AUTO', label: 'Crédit automobile' },
                { value: 'BUSINESS', label: 'Crédit professionnel' },
              ]}
              required
            />

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Montant minimum (FCFA)"
                type="number"
                value={productForm.min_amount}
                onChange={(e) => setProductForm({ ...productForm, min_amount: e.target.value })}
                required
              />
              <Input
                label="Montant maximum (FCFA)"
                type="number"
                value={productForm.max_amount}
                onChange={(e) => setProductForm({ ...productForm, max_amount: e.target.value })}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Durée minimum (mois)"
                type="number"
                value={productForm.min_duration_months}
                onChange={(e) => setProductForm({ ...productForm, min_duration_months: e.target.value })}
                required
              />
              <Input
                label="Durée maximum (mois)"
                type="number"
                value={productForm.max_duration_months}
                onChange={(e) => setProductForm({ ...productForm, max_duration_months: e.target.value })}
                required
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <Input
                label="Taux de base (%)"
                type="number"
                step="0.1"
                value={productForm.base_interest_rate}
                onChange={(e) => setProductForm({ ...productForm, base_interest_rate: e.target.value })}
                required
              />
              <Input
                label="Taux minimum (%)"
                type="number"
                step="0.1"
                value={productForm.min_interest_rate}
                onChange={(e) => setProductForm({ ...productForm, min_interest_rate: e.target.value })}
                required
              />
              <Input
                label="Taux maximum (%)"
                type="number"
                step="0.1"
                value={productForm.max_interest_rate}
                onChange={(e) => setProductForm({ ...productForm, max_interest_rate: e.target.value })}
                required
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <Input
                label="Revenu minimum requis (FCFA)"
                type="number"
                value={productForm.min_income_required}
                onChange={(e) => setProductForm({ ...productForm, min_income_required: e.target.value })}
                required
              />
              <Input
                label="Taux endettement max (%)"
                type="number"
                step="0.1"
                value={productForm.max_debt_ratio}
                onChange={(e) => setProductForm({ ...productForm, max_debt_ratio: e.target.value })}
                required
              />
              <Input
                label="Score minimum requis"
                type="number"
                value={productForm.min_score_required}
                onChange={(e) => setProductForm({ ...productForm, min_score_required: e.target.value })}
                required
              />
            </div>

            <Textarea
              label="Description"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              rows={3}
            />

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="product_active"
                checked={productForm.is_active}
                onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="product_active" className="text-sm font-medium">
                Produit actif
              </label>
            </div>

            <div className="flex gap-4 justify-end pt-4">
              <Button variant="secondary" onClick={() => { setShowProductModal(false); resetProductForm(); }}>
                Annuler
              </Button>
              <Button variant="primary" onClick={handleSaveProduct}>
                {editingProduct ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
};

export default RulesManagement;