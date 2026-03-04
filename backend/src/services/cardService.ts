// backend/src/services/cardService.ts
import { pokemonTcgService } from './pokemonTcgService';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 3600 }); // 1 heure

interface SearchOptions {
  query?: string;
  set_code?: string;
  limit: number;
  offset: number;
  sort?: string;
}

class CardService {
  /**
   * Chercher des cartes avec pagination
   */
  async searchCards(options: SearchOptions): Promise<any> {
    const {
      query = '',
      set_code = '',
      limit = 20,
      offset = 0,
    } = options;

    try {
      let cards: any[] = [];
      let total = 0;

      if (query) {
        // Recherche par nom
        const result = await pokemonTcgService.searchCards(
          query,
          limit,
          offset
        );
        cards = result.cards;
        total = result.total;
      } else if (set_code) {
        // Recherche par set
        cards = await pokemonTcgService.getCardsBySet(set_code, limit);
        total = cards.length;
      } else {
        // Pas de critères
        return {
          cards: [],
          total: 0,
        };
      }

      return {
        cards,
        total,
      };
    } catch (error) {
      console.error('❌ Search error:', error);
      return {
        cards: [],
        total: 0,
      };
    }
  }

  /**
   * Récupérer les détails complets d'une carte
   */
  async getCardById(cardId: string): Promise<any> {
    try {
      const card = await pokemonTcgService.getCardById(cardId);
      
      if (!card) {
        return null;
      }

      // Ajouter l'historique des prix si disponible
      const history = await this.getPriceHistory(cardId, 7);
      
      return {
        ...card,
        price_history: history,
      };
    } catch (error) {
      console.error('❌ Error getting card details:', error);
      return null;
    }
  }

  /**
   * Chercher par nom complet (fulltext)
   */
  async searchByName(name: string, limit: number = 10): Promise<any[]> {
    try {
      const result = await pokemonTcgService.searchCards(name, limit, 0);
      return result.cards;
    } catch (error) {
      console.error('❌ Search by name error:', error);
      return [];
    }
  }

  /**
   * Récupérer l'historique des prix
   */
  async getPriceHistory(
    cardId: string,
    days: number = 30
  ): Promise<any | null> {
    try {
      const cacheKey = `price-history:${cardId}:${days}`;
      
      // Vérifier le cache
      const cached = cache.get<any>(cacheKey);
      if (cached) {
        return cached;
      }

      // En production, vous récupéreriez depuis une base de données
      // Pour maintenant, simuler l'historique
      const card = await pokemonTcgService.getCardById(cardId);
      
      if (!card) {
        return null;
      }

      const history = this.generateMockHistory(
        card.current_price?.eur || 0,
        days
      );

      cache.set(cacheKey, history);

      return {
        card_id: cardId,
        card_name: card.name,
        currency: 'EUR',
        history: history,
      };
    } catch (error) {
      console.error('❌ Price history error:', error);
      return null;
    }
  }

  /**
   * Récupérer tous les sets
   */
  async getAllSets(): Promise<any[]> {
    try {
      return await pokemonTcgService.getAllSets();
    } catch (error) {
      console.error('❌ Get sets error:', error);
      return [];
    }
  }

  /**
   * Logger les scans (pour analytics)
   */
  async logScan(cardId: string, ipAddress: string): Promise<void> {
    try {
      // En production, enregistrer dans la DB
      console.log(`📱 Scan logged: ${cardId} from ${ipAddress}`);
      
      // Pour maintenant, juste enregistrer en mémoire
      const key = `scans:${cardId}`;
      const scans = cache.get<number>(key) || 0;
      cache.set(key, scans + 1, 24 * 60 * 60);
    } catch (error) {
      console.error('❌ Log scan error:', error);
    }
  }

  /**
   * Récupérer les cartes les plus scannées
   */
  async getTopScannedCards(limit: number = 10): Promise<any[]> {
    try {
      // En production, requête DB
      return [];
    } catch (error) {
      console.error('❌ Get top scanned error:', error);
      return [];
    }
  }

  /**
   * Valider un ID de carte
   */
  async validateCardId(cardId: string): Promise<boolean> {
    try {
      const card = await pokemonTcgService.getCardById(cardId);
      return card !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Générer un historique fictif des prix (à remplacer par DB en prod)
   */
  private generateMockHistory(currentPrice: number, days: number): any[] {
    const history = [];
    const basePrice = currentPrice * 0.9; // Commencer 10% plus bas

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      // Variation aléatoire
      const variation = Math.random() * 0.2 - 0.1; // ±10%
      const price = basePrice * (1 + variation);

      history.push({
        date: date.toISOString().split('T')[0],
        price: Math.round(price * 100) / 100,
      });
    }

    return history;
  }

  /**
   * Nettoyer le cache
   */
  clearCache(): void {
    cache.flushAll();
    console.log('✅ Card service cache cleared');
  }
}

export const cardService = new CardService();
