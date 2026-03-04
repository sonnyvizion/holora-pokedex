import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './SearchResults.css';

const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';

  const [results, setResults] = useState<any[]>([]);
  const [prices, setPrices] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<boolean>(false);

  useEffect(() => {
    if (!query) { setLoading(false); return; }

    abortRef.current = false;
    setResults([]);
    setPrices({});
    setLoading(true);
    setError(null);

    const run = async () => {
      try {
        const data = await apiService.searchCards(query);
        const cards = data.data || [];
        if (abortRef.current) return;
        setResults(cards);
        setLoading(false);

        // Charger les prix en parallèle par batch de 5
        const BATCH = 5;
        for (let i = 0; i < cards.length; i += BATCH) {
          if (abortRef.current) break;
          const batch = cards.slice(i, i + BATCH);
          await Promise.allSettled(
            batch.map(async (card: any) => {
              try {
                const detail = await apiService.getCard(card.id);
                if (detail?.current_price && !abortRef.current) {
                  setPrices(prev => ({ ...prev, [card.id]: detail.current_price }));
                }
              } catch {}
            })
          );
        }
      } catch (err) {
        if (!abortRef.current) setError('Erreur lors de la recherche');
        setLoading(false);
      }
    };

    run();
    return () => { abortRef.current = true; };
  }, [query]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="search-results-page">
      <div className="search-header">
        <button onClick={() => navigate('/')}>← Retour</button>
        <h1>Résultats pour "{query}"</h1>
        <p>{results.length} carte(s) trouvée(s)</p>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {results.length === 0 && !error && (
        <div className="no-results">
          <p>Aucune carte trouvée pour "{query}"</p>
          <p>Essayez en anglais ou avec un numéro (ex: 010/217).</p>
        </div>
      )}

      <div className="cards-grid">
        {results.map((card: any) => {
          const price = prices[card.id];
          const hasEur = price?.eur > 0;
          const hasUsd = price?.usd > 0;

          return (
            <div
              key={card.id}
              className="card-item"
              onClick={() => navigate(`/card/${card.id}`)}
            >
              {card.image_url ? (
                <img src={card.image_url} alt={card.name} className="card-thumbnail" />
              ) : (
                <div className="card-thumbnail-placeholder" />
              )}

              <div className="card-item-info">
                <h3>{card.name}</h3>
                <p className="card-item-set">#{card.number} {card.set_code && `• ${card.set_code.toUpperCase()}`}</p>

                <div className="card-item-prices">
                  {price === undefined ? (
                    <div className="price-loading">
                      <span className="price-dot" /><span className="price-dot" /><span className="price-dot" />
                    </div>
                  ) : hasEur || hasUsd ? (
                    <>
                      {hasEur && (
                        <div className="price-pill eur">
                          <span className="price-pill-label">EUR</span>
                          <span className="price-pill-value">€{price.eur.toFixed(2)}</span>
                        </div>
                      )}
                      {hasUsd && (
                        <div className="price-pill usd">
                          <span className="price-pill-label">USD</span>
                          <span className="price-pill-value">${price.usd.toFixed(2)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="price-na">Prix N/A</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchResults;
