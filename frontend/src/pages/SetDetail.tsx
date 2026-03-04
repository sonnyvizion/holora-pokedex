import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './SetDetail.css';

const SetDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [set, setSet] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!id) return;

    Promise.all([
      apiService.getSet(id),
      apiService.getSetCards(id),
    ]).then(([setData, cardsData]) => {
      setSet(setData);
      setCards(cardsData);
      setLoading(false);
      if (setData) {
        document.title = `${setData.name} — Prix Cartes Pokémon | Holora`;
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', `Toutes les ${setData.total_cards} cartes du set ${setData.name} avec prix du marché en euros et dollars.`);
      }
    });
  }, [id]);

  const filtered = cards.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.number?.toString().includes(search)
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="set-detail-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/pokemon">Pokédex</Link>
        <span> / </span>
        <Link to="/pokemon/sets">Sets</Link>
        <span> / </span>
        <span>{set?.name || id}</span>
      </nav>

      {/* Header set */}
      <div className="set-header">
        {set?.image && (
          <img
            src={`${set.image}/logo.png`}
            alt={set.name}
            className="set-detail-logo"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        <div>
          <h1>{set?.name}</h1>
          <p className="set-meta">
            {set?.serie && <span>{set.serie} • </span>}
            <span>{set?.total_cards} cartes</span>
            {set?.releaseDate && <span> • {set.releaseDate}</span>}
          </p>
        </div>
      </div>

      {/* SEO texte */}
      <p className="set-seo-intro">
        Retrouvez toutes les cartes du set <strong>{set?.name}</strong> avec leur prix du marché
        en euros (Cardmarket) et en dollars (TCGPlayer). Cliquez sur une carte pour voir son prix détaillé.
      </p>

      {/* Filtre */}
      <input
        className="set-cards-search"
        type="text"
        placeholder="Filtrer par nom ou numéro..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Grille de cartes */}
      <div className="set-cards-grid">
        {filtered.map(card => (
          <div
            key={card.id}
            className="set-card-item"
            onClick={() => navigate(`/card/${card.id}`)}
            title={`${card.name} — ${card.set_code?.toUpperCase()} #${card.number}`}
          >
            {card.image_url ? (
              <img src={card.image_url} alt={card.name} className="set-card-thumb" loading="lazy" />
            ) : (
              <div className="set-card-placeholder" />
            )}
            <div className="set-card-name">
              <span>{card.name}</span>
              <span className="set-card-num">#{card.number}</span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p style={{ textAlign: 'center', color: '#999', padding: '40px' }}>Aucune carte trouvée</p>
      )}

      {/* Liens internes SEO */}
      <div className="set-related">
        <h2>Explorer d'autres sets</h2>
        <Link to="/pokemon/sets" className="set-all-link">Voir tous les sets Pokémon →</Link>
      </div>
    </div>
  );
};

export default SetDetail;
