// Settings.jsx
import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../hooks/useAuth';
import { User, Lock, Bell, Settings as SettingsIcon } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'security', label: 'Sécurité', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'Système', icon: SettingsIcon },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-1">Gérez vos préférences et paramètres</p>
        </div>

        {message.text && (
          <Alert 
            type={message.type} 
            message={message.text} 
            onClose={() => setMessage({ type: '', text: '' })} 
          />
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar navigation */}
          <div className="lg:col-span-1">
            <Card>
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </Card>
          </div>

          {/* Content */}
          <div className="lg:col-span-3 space-y-6">
            {activeTab === 'profile' && (
              <Card title="Informations du profil">
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Prénom"
                      value={user?.first_name || ''}
                      disabled
                    />
                    <Input
                      label="Nom"
                      value={user?.last_name || ''}
                      disabled
                    />
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                  />
                  <Input
                    label="Téléphone"
                    value={user?.phone || ''}
                    disabled
                  />
                  <div className="pt-4">
                    <p className="text-sm text-gray-600">
                      Pour modifier vos informations, contactez l'administrateur système
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'security' && (
              <Card title="Sécurité du compte">
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Pour des raisons de sécurité, le changement de mot de passe doit être effectué 
                      par l'administrateur système.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">Authentification à deux facteurs</p>
                        <p className="text-sm text-gray-600">Sécurité renforcée du compte</p>
                      </div>
                      <span className="text-sm text-gray-500">Bientôt disponible</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">Sessions actives</p>
                        <p className="text-sm text-gray-600">Gérer vos connexions</p>
                      </div>
                      <span className="text-sm text-gray-500">1 session active</span>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'notifications' && (
              <Card title="Préférences de notification">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium">Nouvelles demandes</p>
                      <p className="text-sm text-gray-600">Recevoir une notification pour chaque nouvelle demande</p>
                    </div>
                    <input type="checkbox" className="toggle" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium">Demandes urgentes</p>
                      <p className="text-sm text-gray-600">Alertes pour les demandes nécessitant une attention immédiate</p>
                    </div>
                    <input type="checkbox" className="toggle" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium">Rapports hebdomadaires</p>
                      <p className="text-sm text-gray-600">Résumé hebdomadaire des activités</p>
                    </div>
                    <input type="checkbox" className="toggle" />
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'system' && (
              <Card title="Paramètres système">
                <div className="space-y-4">
                  <div>
                    <p className="font-medium mb-2">Version du système</p>
                    <p className="text-sm text-gray-600">CreditScore AI v1.0.0</p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">Dernière mise à jour</p>
                    <p className="text-sm text-gray-600">Octobre 2025</p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">Environnement</p>
                    <p className="text-sm text-gray-600">Production</p>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Pour toute assistance technique, contactez le support à support@creditbank.cm
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;