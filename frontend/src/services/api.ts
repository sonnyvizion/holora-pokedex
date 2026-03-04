// frontend/src/services/api.ts
import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

interface ApiResponse<T> {
  data: T;
  meta?: any;
  links?: any;
}

interface ApiError {
  error: {
    code: string;
    message: string;
    details?: any[];
  };
}

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Intercepteur pour les erreurs
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 429) {
          console.warn('⚠️ Rate limit exceeded');
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Chercher les cartes
   */
  async searchCards(
    query: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.api.get<ApiResponse<any[]>>('/cards', {
        params: {
          q: query,
          limit,
          offset,
        },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      return { data: [] };
    }
  }

  /**
   * Récupérer une carte par ID
   */
  async getCard(cardId: string): Promise<any> {
    try {
      const response = await this.api.get<ApiResponse<any>>(
        `/cards/${cardId}`
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return null;
    }
  }

  /**
   * Scanner une carte
   */
  async scanCard(barcode: string): Promise<any> {
    try {
      const response = await this.api.post<ApiResponse<any>>(
        '/cards/scan',
        { barcode }
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return null;
    }
  }

  /**
   * Récupérer l'historique des prix
   */
  async getPriceHistory(
    cardId: string,
    days: number = 30
  ): Promise<any> {
    try {
      const response = await this.api.get<ApiResponse<any>>(
        `/cards/${cardId}/price-history`,
        {
          params: { days },
        }
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return null;
    }
  }

  /**
   * Récupérer tous les sets
   */
  async getSets(): Promise<any[]> {
    try {
      const response = await this.api.get<ApiResponse<any[]>>(
        '/cards/sets/list'
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return [];
    }
  }

  /**
   * Recherche avancée par nom
   */
  async searchByName(name: string, limit: number = 10): Promise<any[]> {
    try {
      const response = await this.api.post<ApiResponse<any[]>>(
        '/cards/search-by-name',
        { name, limit }
      );
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return [];
    }
  }

  /**
   * Récupérer tous les sets
   */
  async getSets(): Promise<any[]> {
    try {
      const response = await this.api.get<ApiResponse<any[]>>('/sets');
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return [];
    }
  }

  /**
   * Récupérer les détails d'un set
   */
  async getSet(setId: string): Promise<any> {
    try {
      const response = await this.api.get<ApiResponse<any>>(`/sets/${setId}`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return null;
    }
  }

  /**
   * Récupérer les cartes d'un set
   */
  async getSetCards(setId: string): Promise<any[]> {
    try {
      const response = await this.api.get<ApiResponse<any[]>>(`/sets/${setId}/cards`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return [];
    }
  }

  /**
   * Forcer le rechargement des prix d'une carte (vide le cache backend)
   */
  async refreshCard(cardId: string): Promise<any> {
    try {
      const response = await this.api.post<ApiResponse<any>>(`/cards/${cardId}/refresh`);
      return response.data.data;
    } catch (error) {
      this.handleError(error);
      return null;
    }
  }

  /**
   * Vérifier la santé du serveur
   */
  async health(): Promise<boolean> {
    try {
      const response = await axios.get(`${API_BASE_URL.split('/api/v1')[0]}/health`);
      return response.status === 200;
    } catch (error) {
      console.error('❌ API health check failed');
      return false;
    }
  }

  /**
   * Gérer les erreurs
   */
  private handleError(error: any): void {
    if (error.response) {
      const apiError = error.response.data as ApiError;
      console.error(
        `❌ API Error [${apiError.error.code}]:`,
        apiError.error.message
      );

      if (apiError.error.details) {
        console.error('Details:', apiError.error.details);
      }
    } else if (error.request) {
      console.error('❌ No response from server');
    } else {
      console.error('❌ Error:', error.message);
    }
  }
}

export const apiService = new ApiService();
