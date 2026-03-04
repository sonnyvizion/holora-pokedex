// frontend/src/pages/Home.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Scanner from '../components/Scanner';
import { apiService } from '../services/api';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      return;
    }

    // Si c'est un ID de carte simple (ex: sv04-001), aller directement
    if (searchQuery.match(/^[a-z]+\d+-\d{3}$/i)) {
      navigate(`/card/${searchQuery}`);
      return;
    }

    // Sinon, aller à la page de recherche
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleQuickSearch = async (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>🎴 Pokémon Card Price Tracker</h1>
          <p>Trouvez le prix exact de vos cartes Pokémon en un instant</p>
        </div>
      </section>

      <section className="search-section">
        <div className="search-methods">
          {/* Onglets */}
          <div className="tabs">
            <button
              className={`tab ${showScanner ? '' : 'active'}`}
              onClick={() => setShowScanner(false)}
            >
              🔍 Rechercher
            </button>
            <button
              className={`tab ${showScanner ? 'active' : ''}`}
              onClick={() => setShowScanner(true)}
            >
              📱 Scanner
            </button>
          </div>

          {/* Mode Recherche */}
          {!showScanner && (
            <div className="search-mode">
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Dracaufeu, Charizard, 010/217..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <button type="submit" disabled={!searchQuery.trim()}>
                  Chercher
                </button>
              </form>

              {/* Suggestions rapides */}
              <div className="quick-searches">
                <p>Cartes populaires:</p>
                <div className="quick-buttons">
                  <button onClick={() => handleQuickSearch('Charizard')}>
                    Charizard
                  </button>
                  <button onClick={() => handleQuickSearch('Pikachu')}>
                    Pikachu
                  </button>
                  <button onClick={() => handleQuickSearch('Blastoise')}>
                    Blastoise
                  </button>
                  <button onClick={() => handleQuickSearch('Venusaur')}>
                    Venusaur
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mode Scanner */}
          {showScanner && (
            <div className="scanner-mode">
              <Scanner autoNavigate={true} />
            </div>
          )}
        </div>
      </section>

      <section className="features">
        <h2>Fonctionnalités</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">📱</span>
            <h3>Scanner QR</h3>
            <p>Scannez directement le code QR de votre carte</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">💰</span>
            <h3>Prix en Temps Réel</h3>
            <p>Prix actualisés régulièrement</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">📊</span>
            <h3>Historique des Prix</h3>
            <p>Suivez l'évolution des prix</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">🌍</span>
            <h3>Multi-devise</h3>
            <p>EUR, USD, GBP supportés</p>
          </div>
        </div>
      </section>

      <section className="info">
        <div className="info-content">
          <h2>À propos</h2>
          <p>
            Une app créée pour Holora sur Shopify. Les prix proviennent
            de sources fiables et sont synchronisés quotidiennement.
          </p>
          <p>
            Que vous soyez collecteur ou vendeur, trouvez les meilleures
            informations de prix pour vos cartes Pokémon.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
