import { Product } from '../types';

/**
 * Helper to safely perform fetch and parse JSON responses,
 * preventing 'Unexpected end of JSON input' syntax errors.
 */
async function safeFetchJson<T = any>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const text = await response.text();

  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      text
        ? `Invalid JSON from server: ${text.slice(0, 100)}`
        : `Empty response from server (Status ${response.status}: ${response.statusText || 'Unknown'})`
    );
  }

  if (!response.ok && data && data.success === false && data.error) {
    throw new Error(data.error);
  }

  return data as T;
}

const getAdminToken = (): string => sessionStorage.getItem('bmk_admin_token') || '';

const getAuthHeaders = (token?: string) => ({
  'Content-Type': 'application/json',
  'X-Admin-Token': token || getAdminToken(),
});

export const productService = {
  /**
   * Fetch all products from the backend API.
   */
  async getProducts(signal?: AbortSignal): Promise<Product[]> {
    try {
      const data = await safeFetchJson<Product[]>('/api/products/', {
        method: 'GET',
        signal,
      });
      if (Array.isArray(data)) {
        return data;
      }
    } catch {
      // Fallback endpoint if needed
      const fallbackData = await safeFetchJson<Product[]>('/api/get_products.php', {
        method: 'GET',
        signal,
      });
      if (Array.isArray(fallbackData)) {
        return fallbackData;
      }
    }
    return [];
  },

  /**
   * Fetch a single product by ID.
   */
  async getProductById(id: string): Promise<Product | null> {
    const data = await safeFetchJson<Product>(`/api/products/?id=${encodeURIComponent(id)}`, {
      method: 'GET',
    });
    return data || null;
  },

  /**
   * Add a new product (Admin authenticated).
   */
  async addProduct(product: Product, token?: string): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const result = await safeFetchJson<{ success: boolean; error?: string; message?: string }>('/api/products/', {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(product),
      });
      return result;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Update an existing product (Admin authenticated).
   */
  async updateProduct(product: Product, token?: string): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const result = await safeFetchJson<{ success: boolean; error?: string; message?: string }>('/api/products/', {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(product),
      });
      return result;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Delete a product by ID (Admin authenticated).
   */
  async deleteProduct(id: string, token?: string): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const result = await safeFetchJson<{ success: boolean; error?: string; message?: string }>(
        `/api/products/?id=${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(token),
        }
      );
      return result;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },
};
