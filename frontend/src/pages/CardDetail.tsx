import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './CardDetail.css';

interface CardData {
  id: string;
  name: string;
  number: string;
  set_code: string;
  set_name: string;
  image_url?: string;
  hp?: number;
  type?: string;
  types?: string[];
  rarity?: string;
  stage?: string;
  evolve_from?: string;
  illustrator?: string;
  retreat?: number;
  attacks?: Array<{ name: string; damage?: number; cost?: string[]; effect?: string }>;
  abilities?: Array<{ type: string; name: string; effect: string }>;
  weaknesses?: Array<{ type: string; value: string }>;
  resistances?: Array<{ type: string; value: string }>;
  legal?: { standard: boolean; expanded: boolean };
  variants?: { firstEdition?: boolean; holo?: boolean; reverse?: boolean };
  current_price?: {
    eur: number;
    usd: number;
    gbp: number;
    eur_low: number;
    eur_avg7: number;
    eur_avg30: number;
    usd_low: number;
    usd_high: number;
    updated_at: string;
    fetched_at: string;
  };
}

const typeColor: Record<string, string> = {
  fire: '#F08030', water: '#6890F0', grass: '#78C850', electric: '#F8D030',
  psychic: '#F85888', fighting: '#C03028', flying: '#A890F0', poison: '#A040A0',
  ground: '#E0C068', rock: '#B8A038', bug: '#A8B820', ghost: '#705898',
  steel: '#B8B8D0', ice: '#98D8D8', dragon: '#7038F8', dark: '#705848',
  fairy: '#EE99AC', normal: '#A8A878', colorless: '#A8A878',
};

const CardDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [card, setCard] = useState<CardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCard = async () => {
      if (!id) { setError('ID manquant'); setLoading(false); return; }
      try {
        const data = await apiService.getCard(id);
        if (!data) setError(`Carte '${id}' non trouvée`);
        else {
          setCard(data);
          document.title = `${data.name} ${data.number} — Prix | Holora`;
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute('content', `Prix de la carte ${data.name} #${data.number} du set ${data.set_name || data.set_code}. EUR et USD en temps réel depuis Cardmarket et TCGPlayer.`);
        }
      } catch (err) {
        setError('Erreur de chargement');
      } finally {
        setLoading(false);
      }
    };
    loadCard();
  }, [id]);

  const handleRefresh = async () => {
    if (!id || refreshing) return;
    setRefreshing(true);
    try {
      const data = await apiService.refreshCard(id);
      if (data) setCard(data);
    } finally {
      setRefreshing(false);
    }
  };

  const getPriceAge = (fetchedAt?: string): { label: string; color: string } => {
    if (!fetchedAt) return { label: '', color: '#999' };
    const hours = (Date.now() - new Date(fetchedAt).getTime()) / 3600000;
    if (hours < 1) return { label: 'il y a moins d\'1h', color: '#2d6a4f' };
    if (hours < 6) return { label: `il y a ${Math.floor(hours)}h`, color: '#2d6a4f' };
    if (hours < 24) return { label: `il y a ${Math.floor(hours)}h`, color: '#e67e22' };
    const days = Math.floor(hours / 24);
    return { label: `il y a ${days}j`, color: '#e63946' };
  };

  if (loading) return <LoadingSpinner />;
  if (error || !card) {
    return (
      <div className="error-page">
        <div className="error-content">
          <p>❌ {error}</p>
          <button onClick={() => navigate('/')}>Retour à l'accueil</button>
        </div>
      </div>
    );
  }

  const hasPrice = card.current_price && (card.current_price.eur > 0 || card.current_price.usd > 0);

  return (
    <div className="card-detail-page">
      {/* Breadcrumb SEO */}
      <nav className="card-breadcrumb">
        <Link to="/pokemon">Pokédex</Link>
        <span> / </span>
        {card.set_code && <Link to={`/pokemon/sets/${card.set_code}`}>{card.set_name || card.set_code.toUpperCase()}</Link>}
        {card.set_code && <span> / </span>}
        <span>{card.name}</span>
      </nav>
      <button className="back-button" onClick={() => navigate(-1)}>← Retour</button>

      <div className="card-container">
        {/* Image */}
        <div className="card-image-section">
          {card.image_url ? (
            <img src={card.image_url} alt={card.name} className="card-image" />
          ) : (
            <div className="card-image-placeholder"><p>Pas d'image</p></div>
          )}

          {/* Badges variantes */}
          {card.variants && (
            <div className="variants-badges">
              {card.variants.firstEdition && <span className="badge badge-gold">1ère Édition</span>}
              {card.variants.holo && <span className="badge badge-blue">Holo</span>}
              {card.variants.reverse && <span className="badge badge-purple">Reverse</span>}
            </div>
          )}
        </div>

        {/* Infos */}
        <div className="card-info-section">
          <div className="card-header">
            <h1>{card.name}</h1>
            <p className="card-id">#{card.number} • {card.set_name || card.set_code}</p>
            {card.illustrator && <p className="card-illustrator">🎨 {card.illustrator}</p>}
          </div>

          {/* Stats */}
          <div className="card-properties">
            {card.hp && (
              <div className="property">
                <span className="label">HP</span>
                <span className="value hp-value">{card.hp}</span>
              </div>
            )}
            {card.stage && (
              <div className="property">
                <span className="label">Stade</span>
                <span className="value">{card.stage}{card.evolve_from ? ` (évolue de ${card.evolve_from})` : ''}</span>
              </div>
            )}
            {card.types && card.types.length > 0 && (
              <div className="property">
                <span className="label">Type</span>
                <div className="types-row">
                  {card.types.map(t => (
                    <span key={t} className="type-badge" style={{ backgroundColor: typeColor[t.toLowerCase()] || '#999' }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
            {card.rarity && (
              <div className="property">
                <span className="label">Rareté</span>
                <span className="value">{card.rarity}</span>
              </div>
            )}
            {card.retreat !== undefined && (
              <div className="property">
                <span className="label">Retraite</span>
                <span className="value">{'⚡'.repeat(card.retreat) || 'Gratuite'}</span>
              </div>
            )}
          </div>

          {/* Légalité */}
          {card.legal && (
            <div className="legal-section">
              <span className={`legal-badge ${card.legal.standard ? 'legal' : 'illegal'}`}>
                {card.legal.standard ? '✓' : '✗'} Standard
              </span>
              <span className={`legal-badge ${card.legal.expanded ? 'legal' : 'illegal'}`}>
                {card.legal.expanded ? '✓' : '✗'} Expanded
              </span>
            </div>
          )}

          {/* Faiblesses / Résistances */}
          {((card.weaknesses && card.weaknesses.length > 0) || (card.resistances && card.resistances.length > 0)) && (
            <div className="wr-section">
              {card.weaknesses && card.weaknesses.length > 0 && (
                <div className="wr-group">
                  <span className="wr-label">Faiblesse</span>
                  {card.weaknesses.map(w => (
                    <span key={w.type} className="type-badge" style={{ backgroundColor: typeColor[w.type.toLowerCase()] || '#999' }}>
                      {w.type} {w.value}
                    </span>
                  ))}
                </div>
              )}
              {card.resistances && card.resistances.length > 0 && (
                <div className="wr-group">
                  <span className="wr-label">Résistance</span>
                  {card.resistances.map(r => (
                    <span key={r.type} className="type-badge" style={{ backgroundColor: typeColor[r.type.toLowerCase()] || '#999' }}>
                      {r.type} {r.value}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Capacités */}
      {card.abilities && card.abilities.length > 0 && (
        <section className="attacks-section">
          <h2>⚡ Capacités</h2>
          {card.abilities.map((a, i) => (
            <div key={i} className="attack-card ability-card">
              <div className="attack-header">
                <span className="ability-type">{a.type}</span>
                <span className="attack-name">{a.name}</span>
              </div>
              <p className="attack-effect">{a.effect}</p>
            </div>
          ))}
        </section>
      )}

      {/* Attaques */}
      {card.attacks && card.attacks.length > 0 && (
        <section className="attacks-section">
          <h2>⚔️ Attaques</h2>
          {card.attacks.map((a, i) => (
            <div key={i} className="attack-card">
              <div className="attack-header">
                {a.cost && (
                  <span className="attack-cost">
                    {a.cost.map((c, j) => (
                      <span key={j} className="energy-dot" style={{ backgroundColor: typeColor[c.toLowerCase()] || '#999' }} title={c} />
                    ))}
                  </span>
                )}
                <span className="attack-name">{a.name}</span>
                {a.damage && <span className="attack-damage">{a.damage}</span>}
              </div>
              {a.effect && <p className="attack-effect">{a.effect}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Prix */}
      <section className="prices-section">
        <div className="prices-header">
          <h2>💰 Prix</h2>
          <button
            className="refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Forcer le rechargement des prix"
          >
            {refreshing ? '⏳' : '🔄'} {refreshing ? 'Chargement...' : 'Rafraîchir'}
          </button>
        </div>
        {hasPrice ? (
          <>
            {/* Prix principaux EUR + USD */}
            <div className="prices-main">
              <div className="price-hero eur">
                <span className="price-hero-label">🇪🇺 Euro — Cardmarket</span>
                <span className="price-hero-value">€{card.current_price!.eur.toFixed(2)}</span>
                <div className="price-sub-row">
                  <div className="price-sub">
                    <span>Min</span>
                    <strong>€{card.current_price!.eur_low.toFixed(2)}</strong>
                  </div>
                  <div className="price-sub">
                    <span>Moy. 7j</span>
                    <strong>€{card.current_price!.eur_avg7.toFixed(2)}</strong>
                  </div>
                  <div className="price-sub">
                    <span>Moy. 30j</span>
                    <strong>€{card.current_price!.eur_avg30.toFixed(2)}</strong>
                  </div>
                </div>
              </div>

              <div className="price-hero usd">
                <span className="price-hero-label">🇺🇸 Dollar — TCGPlayer</span>
                <span className="price-hero-value">${card.current_price!.usd.toFixed(2)}</span>
                <div className="price-sub-row">
                  <div className="price-sub">
                    <span>Min</span>
                    <strong>${card.current_price!.usd_low.toFixed(2)}</strong>
                  </div>
                  <div className="price-sub">
                    <span>Max</span>
                    <strong>${card.current_price!.usd_high.toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            </div>

            {(() => {
              const age = getPriceAge(card.current_price!.fetched_at);
              return (
                <div className="price-updated">
                  <span>Source: Cardmarket / TCGPlayer</span>
                  <span style={{ color: age.color, fontWeight: 600 }}>
                    Récupéré {age.label}
                  </span>
                </div>
              );
            })()}
          </>
        ) : (
          <p className="no-price">Prix non disponible pour cette carte</p>
        )}
      </section>
    </div>
  );
};

export default CardDetail;
