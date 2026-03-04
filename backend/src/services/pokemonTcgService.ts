// backend/src/services/pokemonTcgService.ts
import axios from 'axios';
import NodeCache from 'node-cache';

const API_EN = 'https://api.tcgdex.net/v2/en';
const API_FR = 'https://api.tcgdex.net/v2/fr';
const CACHE_TTL = 6 * 60 * 60; // 6 heures

const cache = new NodeCache({ stdTTL: CACHE_TTL, checkperiod: 600 });

class PokemonTcgService {
  /**
   * Chercher les cartes par nom (FR ou EN) ou par numéro (ex: 010/217)
   */
  async searchCards(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ cards: any[]; total: number }> {
    try {
      const cacheKey = `search:${query}:${limit}:${offset}`;
      const cached = cache.get<any>(cacheKey);
      if (cached) {
        console.log(`📦 Cache hit: ${cacheKey}`);
        return cached;
      }

      let all: any[] = [];

      // Recherche par numéro (ex: "010/217", "10/217", "010")
      const numberMatch = query.match(/^(\d+)(?:\/\d+)?$/);
      if (numberMatch) {
        const localId = String(parseInt(numberMatch[1], 10)); // enlever les zéros
        const response = await axios.get(`${API_EN}/cards`, {
          params: { localId },
          timeout: 30000,
        });
        all = response.data || [];
      } else {
        // Recherche par nom EN d'abord
        const [enRes, frRes] = await Promise.allSettled([
          axios.get(`${API_EN}/cards`, { params: { name: query }, timeout: 30000 }),
          axios.get(`${API_FR}/cards`, { params: { name: query }, timeout: 30000 }),
        ]);

        const enCards: any[] = enRes.status === 'fulfilled' ? (enRes.value.data || []) : [];
        const frCards: any[] = frRes.status === 'fulfilled' ? (frRes.value.data || []) : [];

        // Fusionner sans doublons (même id)
        const seen = new Set(enCards.map((c: any) => c.id));
        const frOnly = frCards.filter((c: any) => !seen.has(c.id));
        all = [...enCards, ...frOnly];
      }

      const sliced = all.slice(offset, offset + limit);
      const cards = sliced.map((c: any) => this.transformCardSummary(c));

      const result = { cards, total: all.length };
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('❌ TCGdex search error:', error);
      return { cards: [], total: 0 };
    }
  }

  /**
   * Récupérer une carte par ID (avec prix)
   */
  async getCardById(cardId: string): Promise<any> {
    try {
      const cacheKey = `card:${cardId}`;

      const cached = cache.get<any>(cacheKey);
      if (cached) {
        console.log(`📦 Cache hit: ${cacheKey}`);
        return cached;
      }

      const response = await axios.get(`${API_EN}/cards/${cardId}`, {
        timeout: 30000,
      });

      const card = response.data;
      const transformed = this.transformCardDetail(card);

      cache.set(cacheKey, transformed);
      return transformed;
    } catch (error) {
      console.error(`❌ TCGdex error fetching card ${cardId}:`, error);
      return null;
    }
  }

  /**
   * Récupérer les cartes d'un set
   */
  async getCardsBySet(setId: string, limit: number = 100): Promise<any[]> {
    try {
      const cacheKey = `set:${setId}`;

      const cached = cache.get<any>(cacheKey);
      if (cached) return cached;

      const response = await axios.get(`${API_EN}/sets/${setId}/cards`, {
        timeout: 30000,
      });

      const cards = (response.data || [])
        .slice(0, limit)
        .map((c: any) => this.transformCardSummary(c));

      cache.set(cacheKey, cards);
      return cards;
    } catch (error) {
      console.error(`❌ TCGdex error fetching set ${setId}:`, error);
      return [];
    }
  }

  /**
   * Récupérer un set par ID
   */
  async getSetById(setId: string): Promise<any> {
    try {
      const cacheKey = `setdetail:${setId}`;
      const cached = cache.get<any>(cacheKey);
      if (cached) return cached;

      const response = await axios.get(`${API_EN}/sets/${setId}`, { timeout: 30000 });
      const s = response.data;
      const result = {
        id: s.id,
        name: s.name,
        total_cards: s.cardCount?.total || s.cardCount?.official || 0,
        image: s.logo,
        symbol: s.symbol,
        serie: s.serie?.name || '',
        releaseDate: s.releaseDate || '',
      };
      cache.set(cacheKey, result, 24 * 60 * 60);
      return result;
    } catch {
      return null;
    }
  }

  /**
   * Récupérer tous les sets
   */
  async getAllSets(): Promise<any[]> {
    try {
      const cacheKey = 'all:sets';

      const cached = cache.get<any>(cacheKey);
      if (cached) return cached;

      const response = await axios.get(`${API_EN}/sets`, {
        timeout: 30000,
      });

      const sets = (response.data || []).map((set: any) => ({
        id: set.id,
        name: set.name,
        total_cards: set.cardCount?.total || set.cardCount?.official || 0,
        image: set.logo,
      }));

      cache.set(cacheKey, sets, 24 * 60 * 60);
      return sets;
    } catch (error) {
      console.error('❌ TCGdex error fetching sets:', error);
      return [];
    }
  }

  /**
   * Transformer un résumé de carte (liste)
   */
  private transformCardSummary(card: any): any {
    return {
      id: card.id,
      name: card.name,
      number: card.localId || card.id?.split('-')[1] || '',
      set_code: card.id?.split('-')[0] || '',
      set_name: '',
      image_url: card.image ? `${card.image}/high.webp` : undefined,
      current_price: null,
      updated_at: new Date().toISOString(),
    };
  }

  /**
   * Transformer les détails complets d'une carte
   */
  private transformCardDetail(card: any): any {
    const cm = card.pricing?.cardmarket || {};
    const tcg = card.pricing?.tcgplayer || {};

    const eurPrice = cm.trend || cm.avg7 || cm.avg30 || cm.avg || 0;
    const usdEntry = Object.values(tcg).find((v: any) => v?.marketPrice) as any;
    const usdPrice = usdEntry?.marketPrice || usdEntry?.midPrice || 0;

    return {
      id: card.id,
      name: card.name,
      number: card.localId || '',
      set_code: card.set?.id || '',
      set_name: card.set?.name || '',
      image_url: card.image ? `${card.image}/high.webp` : undefined,
      hp: card.hp,
      type: Array.isArray(card.types) ? card.types[0] : undefined,
      types: card.types,
      rarity: card.rarity,
      stage: card.stage,
      evolve_from: card.evolveFrom,
      illustrator: card.illustrator,
      attacks: card.attacks || [],
      abilities: card.abilities || [],
      weaknesses: card.weaknesses || [],
      resistances: card.resistances || [],
      retreat: card.retreat,
      legal: card.legal,
      variants: card.variants,
      current_price: {
        eur: eurPrice,
        usd: usdPrice,
        gbp: eurPrice ? Math.round(eurPrice * 0.85 * 100) / 100 : 0,
        eur_low: cm.low || 0,
        eur_avg7: cm.avg7 || 0,
        eur_avg30: cm.avg30 || 0,
        usd_low: usdEntry?.lowPrice || 0,
        usd_high: usdEntry?.highPrice || 0,
        updated_at: cm.updated || tcg.updated || new Date().toISOString(),
        fetched_at: new Date().toISOString(),
      },
      updated_at: card.updated || new Date().toISOString(),
    };
  }

  clearCache(): void {
    cache.flushAll();
    console.log('✅ Cache cleared');
  }

  clearCardCache(cardId: string): void {
    cache.del(`card:${cardId}`);
    console.log(`✅ Cache cleared for card: ${cardId}`);
  }

  getCacheStats(): any {
    const keys = cache.keys();
    return { keys_count: keys.length, keys };
  }
}

export const pokemonTcgService = new PokemonTcgService();
