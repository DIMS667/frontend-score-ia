// Profile.jsx
import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { Loader } from '../../components/common/Loader';
import { useAuth } from '../../hooks/useAuth';
import userService from '../../services/userService';
import { User, Save } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await userService.getMyProfile();
      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const updated = await userService.updateClientProfile(profile.id, profile);
      setProfile(updated);
      setMessage({ type: 'success', text: 'Profil mis à jour avec succès' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur lors de la mise à jour' });
    } finally {
      setSaving(false);
    }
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
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mon profil</h1>
          <p className="text-gray-600 mt-1">Gérez vos informations personnelles</p>
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        {/* Informations utilisateur */}
        <Card title="Informations du compte">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600">Nom d'utilisateur</p>
              <p className="font-semibold">{user?.username}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Nom complet</p>
              <p className="font-semibold">{user?.first_name} {user?.last_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Téléphone</p>
              <p className="font-semibold">{user?.phone}</p>
            </div>
          </div>
        </Card>

        {/* Profil client */}
        {profile && (
          <form onSubmit={handleSubmit}>
            <Card title="Profil client">
              <div className="grid md:grid-cols-2 gap-6">
                <Input
                  label="Numéro CNI"
                  name="cni_number"
                  value={profile.cni_number}
                  onChange={handleChange}
                  required
                />

                <Input
                  label="Date de naissance"
                  name="birth_date"
                  type="date"
                  value={profile.birth_date}
                  onChange={handleChange}
                  required
                />

                <Input
                  label="Lieu de naissance"
                  name="birth_place"
                  value={profile.birth_place}
                  onChange={handleChange}
                />

                <Select
                  label="Situation matrimoniale"
                  name="marital_status"
                  value={profile.marital_status}
                  onChange={handleChange}
                  options={[
                    { value: 'SINGLE', label: 'Célibataire' },
                    { value: 'MARRIED', label: 'Marié(e)' },
                    { value: 'DIVORCED', label: 'Divorcé(e)' },
                    { value: 'WIDOWED', label: 'Veuf/Veuve' },
                  ]}
                />

                <Input
                  label="Nombre de personnes à charge"
                  name="dependents"
                  type="number"
                  value={profile.dependents}
                  onChange={handleChange}
                />

                <Input
                  label="Ville"
                  name="city"
                  value={profile.city}
                  onChange={handleChange}
                />

                <div className="md:col-span-2">
                  <Input
                    label="Adresse complète"
                    name="address"
                    value={profile.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Select
                  label="Statut professionnel"
                  name="employment_status"
                  value={profile.employment_status}
                  onChange={handleChange}
                  options={[
                    { value: 'EMPLOYEE', label: 'Salarié' },
                    { value: 'CIVIL_SERVANT', label: 'Fonctionnaire' },
                    { value: 'SELF_EMPLOYED', label: 'Indépendant' },
                    { value: 'UNEMPLOYED', label: 'Sans emploi' },
                  ]}
                />

                <Input
                  label="Employeur"
                  name="employer"
                  value={profile.employer}
                  onChange={handleChange}
                />

                <Input
                  label="Fonction"
                  name="job_title"
                  value={profile.job_title}
                  onChange={handleChange}
                />

                <Input
                  label="Secteur d'activité"
                  name="sector"
                  value={profile.sector}
                  onChange={handleChange}
                />

                <Input
                  label="Ancienneté (années)"
                  name="seniority_years"
                  type="number"
                  step="0.1"
                  value={profile.seniority_years}
                  onChange={handleChange}
                />

                <Input
                  label="Revenu mensuel net (FCFA)"
                  name="monthly_income"
                  type="number"
                  value={profile.monthly_income}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mt-6 flex justify-end">
                <Button type="submit" variant="primary" loading={saving}>
                  <Save className="w-5 h-5" />
                  Enregistrer les modifications
                </Button>
              </div>
            </Card>
          </form>
        )}

        {/* Statistiques */}
        {profile && (
          <Card title="Informations financières">
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600">Crédits en cours</p>
                <p className="text-2xl font-bold">{profile.existing_credits}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mensualités totales</p>
                <p className="text-2xl font-bold">{parseInt(profile.monthly_debt_payment || 0).toLocaleString()} FCFA</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Taux d'endettement</p>
                <p className={`text-2xl font-bold ${profile.debt_ratio > 33 ? 'text-red-600' : 'text-green-600'}`}>
                  {parseFloat(profile.debt_ratio || 0).toFixed(1)}%
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Profile;