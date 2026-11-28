import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Product, ProductDomain, ProductCategoryType, CustomCategory, ProductDomainType } from '../types';
import productsData from '../data/products.json';
import { DOMAIN_STRUCTURE } from '../constants';
import { productService } from '../services/productService';

// Cast the bundled JSON to Product[] — last-resort fallback only
const BUNDLED_PRODUCTS: Product[] = productsData.map(p => ({
  ...p,
  domain: p.domain as ProductDomain,
  category: p.category as ProductCategoryType,
  specTable: (Array.isArray(p.specTable) ? {} : (p.specTable ?? {})) as Record<string, string>,
}));

/** Get the admin token stored by Admin.tsx after login */
const getAdminToken = (): string => sessionStorage.getItem('bmk_admin_token') || '';

/** Build auth headers for protected API endpoints */
const authHeaders = () => ({
  'Content-Type': 'application/json',
  'X-Admin-Token': getAdminToken(),
});

/** Safe JSON fetch helper to avoid 'Unexpected end of JSON input' */
const safeRequest = async (url: string, init?: RequestInit) => {
  const res = await fetch(url, init);
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Server error: ${res.status} ${res.statusText}`);
  }
};

interface ProductContextType {
  products: Product[];
  categories: CustomCategory[];
  customDomains: string[];
  settings: Record<string, string>;
  isLoading: boolean;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addCategory: (name: string, domain: string) => void;
  deleteCategory: (name: string) => void;
  addDomain: (name: string) => void;
  deleteDomain: (name: string) => void;
  resetToDefault: () => void;
  syncDefaults: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const hasLoaded = useRef(false);
  const isProductsDirty = useRef(false);
  const isCategoriesDirty = useRef(false);
  const isDomainsDirty = useRef(false);

  const [categories, setCategories] = useState<CustomCategory[]>([]);
  const [customDomains, setCustomDomains] = useState<string[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  // ── On mount: PHP API is the single source of truth ─────────────────────────
  useEffect(() => {
    // Clear stale cache once to ensure users get the latest SQL data
    if (!localStorage.getItem('bmk_sql_synced')) {
      localStorage.removeItem('bmk_products');
      localStorage.removeItem('bmk_categories');
      localStorage.setItem('bmk_sql_synced', 'true');
    }

    const controller = new AbortController();


    const fetchAll = async () => {
      try {
        // Fetch Products
        const prodData = await productService.getProducts(controller.signal);
        if (Array.isArray(prodData) && prodData.length > 0) {
          setProducts(prodData as Product[]);
          try { localStorage.setItem('bmk_products', JSON.stringify(prodData)); } catch {}
        } else {
          loadFromLocalFallback();
        }

        // Fetch Categories
        const catRes = await fetch('/api/get_categories.php', { signal: controller.signal });
        if (catRes.ok) {
          const catData = await catRes.json();
          if (Array.isArray(catData) && catData.length > 0) {
            setCategories(catData as CustomCategory[]);
            try { localStorage.setItem('bmk_categories', JSON.stringify(catData)); } catch {}
          } else {
            loadCategoriesFallback();
            isCategoriesDirty.current = true;
          }
        } else {
          loadCategoriesFallback();
        }

        // Fetch Domains
        const domRes = await fetch('/api/get_domains.php', { signal: controller.signal });
        if (domRes.ok) {
          const domData = await domRes.json();
          if (Array.isArray(domData) && domData.length > 0) {
            setCustomDomains(domData as string[]);
            try { localStorage.setItem('bmk_domains', JSON.stringify(domData)); } catch {}
          } else {
            loadDomainsFallback();
            isDomainsDirty.current = true;
          }
        } else {
          loadDomainsFallback();
        }

        // Fetch Settings
        const setRes = await fetch('/api/get_settings.php', { signal: controller.signal });
        if (setRes.ok) {
          const setData = await setRes.json();
          if (typeof setData === 'object') setSettings(setData);
        }

      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.warn('Sync error:', err.message);
      } finally {
        hasLoaded.current = true;
        setIsLoading(false);
      }
    };

    fetchAll();

    // Auto-refresh every 2 minutes to keep site updated across all tabs
    const interval = setInterval(() => {
      if (!isProductsDirty.current && !isCategoriesDirty.current && !isDomainsDirty.current) {
        fetchAll();
      }
    }, 120000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);


  const loadFromLocalFallback = () => {
    try {
      const saved = localStorage.getItem('bmk_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed as Product[]);
          return;
        }
      }
    } catch {}
    setProducts([]); // No fallback to static JSON
  };


  const loadCategoriesFallback = () => {
    try {
      const saved = localStorage.getItem('bmk_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCategories(parsed);
          return;
        }
      }
    } catch {}
    const defaults: CustomCategory[] = [];
    DOMAIN_STRUCTURE.forEach((d: any) => {
      d.categories.forEach((c: string) => {
        defaults.push({ name: c, domain: d.name });
      });
    });
    setCategories(defaults);
  };

  const loadDomainsFallback = () => {
    try {
      const saved = localStorage.getItem('bmk_domains');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCustomDomains(parsed);
          return;
        }
      }
    } catch {}
    setCustomDomains(Object.values(ProductDomain));
  };

  // ── Mutators ──────────────────────────────────────────────────────────────────
  const addProduct = async (product: Product) => {
    try {
      const data = await productService.addProduct(product);
      if (data.success) {
        setProducts(prev => {
          const exists = prev.some(p => p.id === product.id);
          return exists ? prev.map(p => (p.id === product.id ? product : p)) : [...prev, product];
        });
        if (product.category && !categories.some(c => c.name === product.category)) {
          await addCategory(product.category as string, product.domain);
        }
      } else {
        alert('Failed to add product: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const updateProduct = async (updated: Product) => {
    try {
      const data = await productService.updateProduct(updated);
      if (data.success) {
        setProducts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
        if (updated.category && !categories.some(c => c.name === updated.category)) {
          await addCategory(updated.category as string, updated.domain);
        }
      } else {
        alert('Failed to update product: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const data = await productService.deleteProduct(id);
      if (data.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        alert('Failed to delete product: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const addCategory = async (name: string, domain: string) => {
    if (!name) return;
    if (categories.some(c => c.name === name)) return;
    try {
      const data = await safeRequest('/api/categories/', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name, domain }),
      });
      if (data.success) {
        setCategories(prev => [...prev, { name, domain }]);
      } else {
        alert('Failed to add category: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const deleteCategory = async (name: string) => {
    try {
      const data = await safeRequest(`/api/categories/?name=${encodeURIComponent(name)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (data.success) {
        setCategories(prev => prev.filter(c => c.name !== name));
        const prodData = await safeRequest('/api/get_products.php');
        if (Array.isArray(prodData)) {
          setProducts(prodData);
        }
      } else {
        alert('Failed to delete category: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const addDomain = async (name: string) => {
    if (!name) return;
    if (customDomains.includes(name)) return;
    try {
      const data = await safeRequest('/api/domains/', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name }),
      });
      if (data.success) {
        setCustomDomains(prev => [...prev, name]);
      } else {
        alert('Failed to add domain: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const deleteDomain = async (name: string) => {
    try {
      const data = await safeRequest(`/api/domains/?name=${encodeURIComponent(name)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (data.success) {
        setCustomDomains(prev => prev.filter(d => d !== name));
        setCategories(prev => prev.filter(c => c.domain !== name));
        const prodData = await safeRequest('/api/get_products.php');
        if (Array.isArray(prodData)) {
          setProducts(prodData);
        }
      } else {
        alert('Failed to delete domain: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  const syncDefaults = async () => {
    const coreDomains = [
      'Pressure Instrumentation',
      'Temperature Instrumentation',
      'Level Instrumentation',
      'Valves & Accessories',
      'Flameproof Products'
    ];
    for (const d of coreDomains) {
      await addDomain(d);
    }

    const coreCats: CustomCategory[] = [
      { name: 'Pressure Switches', domain: 'Pressure Instrumentation' },
      { name: 'Diaphragm Seals', domain: 'Pressure Instrumentation' },
      { name: 'Pressure Gauges', domain: 'Pressure Instrumentation' },
      { name: 'Pressure Transmitters', domain: 'Pressure Instrumentation' },
      { name: 'Temperature Switches', domain: 'Temperature Instrumentation' },
      { name: 'Temperature Gauges', domain: 'Temperature Instrumentation' },
      { name: 'Temperature Transmitters', domain: 'Temperature Instrumentation' },
      { name: 'Level Switches', domain: 'Level Instrumentation' },
      { name: 'Level Gauges', domain: 'Level Instrumentation' },
      { name: 'Needle & Manifold Valves', domain: 'Valves & Accessories' },
      { name: 'Instrumentation Accessories', domain: 'Valves & Accessories' },
      { name: 'Flameproof Electrical Products', domain: 'Flameproof Products' }
    ];
    for (const c of coreCats) {
      await addCategory(c.name, c.domain);
    }
  };

  const resetToDefault = async () => {
    try {
      const res = await fetch('/api/seed_database.php', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'reset_seed' }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Database successfully reset to defaults.');
        window.location.reload();
      } else {
        alert('Reset failed: ' + data.error);
      }
    } catch (err: any) {
      alert('Network error: ' + err.message);
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        customDomains,
        settings,
        isLoading,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        addDomain,
        deleteDomain,
        resetToDefault,
        syncDefaults,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
};