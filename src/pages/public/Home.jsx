// Home.jsx
import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Zap, TrendingUp } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            CreditScore AI
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Système intelligent de gestion de crédit pour les banques camerounaises. 
            Automatisez l'analyse, réduisez les risques et accélérez vos décisions.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/login" className="btn btn-primary btn-lg">
              Se connecter
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Créer un compte
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Analyse Rapide</h3>
            <p className="text-gray-600">
              Score calculé en moins d'1 seconde avec notre moteur d'IA avancé
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Sécurisé & Conforme</h3>
            <p className="text-gray-600">
              Conforme COBAC, BEAC et IFRS9 avec traçabilité complète
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Réduction des Risques</h3>
            <p className="text-gray-600">
              Analyse prédictive pour minimiser les défauts de paiement
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;