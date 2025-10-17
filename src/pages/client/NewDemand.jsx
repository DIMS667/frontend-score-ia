// NewDemand.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Textarea } from '../../components/common/Textarea';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import demandService from '../../services/demandService';
import { validateDemandForm } from '../../utils/validators';
import { CREDIT_TYPES, CREDIT_TYPE_LABELS } from '../../utils/constants';
import { FileText } from 'lucide-react';

const NewDemand = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    credit_type: '',
    amount: '',
    duration_months: '',
    purpose: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const creditTypeOptions = Object.keys(CREDIT_TYPES).map(key => ({
    value: key,
    label: CREDIT_TYPE_LABELS[key]
  }));

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      const validation = validateDemandForm(formData);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateDemandForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      const demand = await demandService.createDemand(formData);
      setSuccessMessage('Demande créée avec succès !');
      setTimeout(() => {
        navigate(`/client/demands/${demand.id}`);
      }, 1500);
    } catch (error) {
      setErrors({ submit: error.response?.data?.error || 'Erreur lors de la création' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Nouvelle demande de crédit</h1>
          <p className="text-gray-600 mt-2">Remplissez le formulaire pour soumettre votre demande</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center">
            {[1, 2].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${currentStep >= step ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                  {step}
                </div>
                {step < 2 && (
                  <div className={`flex-1 h-1 mx-2 ${currentStep > step ? 'bg-primary-600' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm text-gray-600">Informations crédit</span>
            <span className="text-sm text-gray-600">Récapitulatif</span>
          </div>
        </div>

        {successMessage && <Alert type="success" message={successMessage} />}
        {errors.submit && <Alert type="error" message={errors.submit} onClose={() => setErrors({ ...errors, submit: '' })} />}

        <form onSubmit={handleSubmit}>
          <Card>
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold mb-4">Informations sur le crédit</h2>

                <Select
                  label="Type de crédit"
                  name="credit_type"
                  value={formData.credit_type}
                  onChange={handleChange}
                  options={creditTypeOptions}
                  error={errors.credit_type}
                  required
                />

                <Input
                  label="Montant demandé (FCFA)"
                  name="amount"
                  type="number"
                  value={formData.amount}
                  onChange={handleChange}
                  error={errors.amount}
                  placeholder="Ex: 5000000"
                  required
                />

                <Input
                  label="Durée (mois)"
                  name="duration_months"
                  type="number"
                  value={formData.duration_months}
                  onChange={handleChange}
                  error={errors.duration_months}
                  placeholder="Ex: 24"
                  required
                />

                <Textarea
                  label="Objet du crédit"
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  error={errors.purpose}
                  placeholder="Décrivez l'utilisation prévue du crédit..."
                  rows={4}
                  required
                />

                <div className="flex justify-end">
                  <Button type="button" onClick={handleNext} variant="primary">
                    Suivant
                  </Button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold mb-4">Récapitulatif de votre demande</h2>

                <div className="bg-gray-50 p-6 rounded-lg space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Type de crédit</p>
                    <p className="font-semibold">{CREDIT_TYPE_LABELS[formData.credit_type]}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Montant demandé</p>
                    <p className="font-semibold text-xl text-primary-600">{parseInt(formData.amount).toLocaleString()} FCFA</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Durée</p>
                    <p className="font-semibold">{formData.duration_months} mois</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Objet</p>
                    <p className="text-gray-700">{formData.purpose}</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Note :</strong> Après soumission, votre demande sera analysée automatiquement. 
                    Vous recevrez une notification dès qu'une décision sera prise.
                  </p>
                </div>

                <div className="flex gap-4 justify-between">
                  <Button type="button" onClick={handleBack} variant="secondary">
                    Retour
                  </Button>
                  <Button type="submit" variant="primary" loading={loading}>
                    <FileText className="w-5 h-5" />
                    Soumettre la demande
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </form>
      </div>
    </Layout>
  );
};

export default NewDemand;