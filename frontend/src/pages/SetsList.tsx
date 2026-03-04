import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './SetsList.css';

const SetsList: React.FC = () => {
  const [sets, setSets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Tous les Sets Pokémon — Prix des Cartes | Holora';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Liste complète de tous les sets de cartes Pokémon avec prix du marché. Scarlet & Violet, Sword & Shield, XY, et bien plus.');

    apiService.getSets().then(data => {
      setSets(data);
      setLoading(false);
    });
  }, []);

  const filtered = sets.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.id?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="sets-list-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/pokemon">Pokédex</Link>
        <span> / </span>
        <span>Sets</span>
      </nav>

      <div className="sets-list-header">
        <h1>Tous les Sets Pokémon</h1>
        <p>{sets.length} sets disponibles</p>
        <input
          className="sets-search"
          type="text"
          placeholder="Filtrer par nom..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="sets-full-grid">
        {filtered.map(set => (
          <Link key={set.id} to={`/pokemon/sets/${set.id}`} className="set-item">
            {set.image && (
              <img
                src={`${set.image}/logo.png`}
                alt={set.name}
                className="set-item-logo"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            )}
            <div className="set-item-info">
              <strong>{set.name}</strong>
              <span>{set.total_cards} cartes</span>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="sets-empty">Aucun set trouvé pour "{search}"</p>
      )}
    </div>
  );
};

export default SetsList;
