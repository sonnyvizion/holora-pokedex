import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import './PokemonIndex.css';

const POPULAR_SEARCHES = ['Charizard', 'Pikachu', 'Mewtwo', 'Rayquaza', 'Umbreon', 'Gengar'];
const POPULAR_SETS = ['sv03.5', 'sv06', 'swsh12pt5', 'base1', '151'];

const PokemonIndex: React.FC = () => {
  const navigate = useNavigate();
  const [sets, setSets] = useState<any[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Pokédex & Prix Cartes Pokémon | Holora';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'Trouvez le prix de vos cartes Pokémon. Base de données complète avec prix Cardmarket et TCGPlayer en temps réel.');

    apiService.getSets().then(data => {
      // Trier par popularité (sets récents en premier)
      setSets(data.slice(0, 20));
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="pokemon-index">
      {/* Hero SEO */}
      <section className="pokedex-hero">
        <div className="pokedex-hero-content">
          <h1>Pokédex & Prix des Cartes Pokémon</h1>
          <p>
            Base de données complète — prix du marché en euros et dollars,
            mis à jour quotidiennement depuis Cardmarket et TCGPlayer.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Cherchez une carte : Dracaufeu, Pikachu, 010/217..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus
            />
            <button type="submit">Rechercher</button>
          </form>
        </div>
      </section>

      {/* Recherches populaires */}
      <section className="pokedex-section">
        <h2>Cartes populaires</h2>
        <div className="popular-chips">
          {POPULAR_SEARCHES.map(p => (
            <button key={p} className="chip" onClick={() => navigate(`/search?q=${encodeURIComponent(p)}`)}>
              {p}
            </button>
          ))}
        </div>
      </section>

      {/* Sets populaires */}
      <section className="pokedex-section">
        <div className="section-header">
          <h2>Sets Pokémon</h2>
          <Link to="/pokemon/sets" className="see-all">Voir tous les sets →</Link>
        </div>
        <div className="sets-grid">
          {sets.map(set => (
            <Link key={set.id} to={`/pokemon/sets/${set.id}`} className="set-card">
              {set.image ? (
                <img src={`${set.image}/logo.png`} alt={set.name} className="set-logo" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              ) : null}
              <span className="set-name">{set.name}</span>
              <span className="set-count">{set.total_cards} cartes</span>
            </Link>
          ))}
        </div>
      </section>

      {/* SEO content */}
      <section className="pokedex-section pokedex-seo">
        <h2>À propos du Pokédex Holora</h2>
        <p>
          Notre Pokédex recense toutes les cartes Pokémon disponibles en
          français et en anglais. Chaque fiche carte affiche le <strong>prix du marché</strong> en
          temps réel depuis Cardmarket (EUR) et TCGPlayer (USD).
        </p>
        <p>
          Que vous soyez collectionneur, joueur ou vendeur, trouvez instantanément
          la valeur de vos cartes : Dracaufeu, Pikachu, Ronflex, cartes EX, GX,
          V, VMAX, et toutes les raretés.
        </p>
        <p>
          Parcourez les sets par série : Scarlet &amp; Violet, Sword &amp; Shield,
          Sun &amp; Moon, XY, noir &amp; Blanc, et les sets classiques.
        </p>
      </section>
    </div>
  );
};

export default PokemonIndex;
