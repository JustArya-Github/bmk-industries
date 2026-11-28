import React, { useState, useEffect } from 'react';
import { Lock, User, Key, ShieldAlert, LayoutDashboard, Package, Layers, Image as ImageIcon, LogOut, FileText, Database, MessageSquare, BookOpen } from 'lucide-react';
import Button from '../components/Button';
import AdminProducts from '../components/admin/AdminProducts';
import AdminProductForm from '../components/admin/AdminProductForm';
import AdminCategories from '../components/admin/AdminCategories';
import AdminMediaLibrary from '../components/admin/AdminMediaLibrary';
import AdminDashboard from '../components/admin/AdminDashboard';
import AdminCatalogues from '../components/admin/AdminCatalogues';
import AdminSettings from '../components/admin/AdminSettings';
import AdminDatabase from '../components/admin/AdminDatabase';
import AdminQuotes from '../components/admin/AdminQuotes';
import AdminBlogs from '../components/admin/AdminBlogs';
import AdminBlogForm from '../components/admin/AdminBlogForm';
import AdminBlogTaxonomy from '../components/admin/AdminBlogTaxonomy';
import { Product } from '../types';
import { BlogPost } from '../services/blogService';

type AdminView = 'dashboard' | 'products' | 'product-form' | 'categories' | 'media' | 'catalogues' | 'settings' | 'database' | 'quotes' | 'blogs' | 'blog-form' | 'blog-taxonomy';

const Admin: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [view, setView] = useState<AdminView>('dashboard');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem('bmk_admin_auth') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem('bmk_admin_auth', 'true');
        if (data.token) sessionStorage.setItem('bmk_admin_token', data.token);
      } else {
        setAuthError(data.error || 'Invalid credentials.');
      }
    } catch {
      setAuthError('Network error. Make sure the dev server is running.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('bmk_admin_auth');
    sessionStorage.removeItem('bmk_admin_token');
    setEmail(''); setPassword('');
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setView('product-form');
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setView('product-form');
  };

  const handleFormDone = () => {
    setEditingProduct(null);
    setView('products');
  };

  const handleEditBlog = (post: BlogPost) => {
    setEditingBlog(post);
    setView('blog-form');
  };

  const handleAddBlog = () => {
    setEditingBlog(null);
    setView('blog-form');
  };

  const handleBlogDone = () => {
    setEditingBlog(null);
    setView('blogs');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
        <div className="bg-white p-10 rounded-lg shadow-xl border border-slate-200 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-bmk-blue rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-bmk-blue">Admin Panel</h1>
            <p className="text-slate-500 text-sm mt-1">BMK Industries — Secure Access</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-2.5 text-slate-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded text-sm focus:border-bmk-blue focus:outline-none"
                  placeholder="bmkindustries@gmail.com" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
              <div className="relative">
                <Key size={16} className="absolute left-3 top-2.5 text-slate-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded text-sm focus:border-bmk-blue focus:outline-none"
                  placeholder="••••••••" required />
              </div>
            </div>
            {authError && (
              <div className="bg-red-50 text-red-600 px-4 py-2 rounded text-xs flex items-center gap-2">
                <ShieldAlert size={14} /> {authError}
              </div>
            )}
            <Button type="submit" size="lg" className="w-full">Login to Dashboard</Button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'blogs', label: 'Blog & Articles', icon: BookOpen },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Product Categories', icon: Layers },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'catalogues', label: 'Catalogues', icon: FileText },
    { id: 'quotes', label: 'Quote Requests', icon: MessageSquare },
    { id: 'settings', label: 'Standard Term & Policy', icon: Key },
    { id: 'database', label: 'Database Control', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-bmk-blue text-white flex flex-col min-h-screen flex-shrink-0">
        <div className="px-6 py-6 border-b border-white/10">
          <div className="text-lg font-bold">BMK Admin</div>
          <div className="text-xs text-white/50 mt-0.5">Management Portal</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = view === item.id || 
              (view === 'product-form' && item.id === 'products') ||
              ((view === 'blog-form' || view === 'blog-taxonomy') && item.id === 'blogs');
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as AdminView)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-bmk-blue shadow-sm'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {view === 'dashboard' && <AdminDashboard onNavigate={v => setView(v as AdminView)} />}
        {view === 'blogs' && (
          <AdminBlogs
            onEdit={handleEditBlog}
            onAdd={handleAddBlog}
            onManageTaxonomy={() => setView('blog-taxonomy')}
            onPreview={slug => window.open(`/blog/${slug}`, '_blank')}
          />
        )}
        {view === 'blog-form' && <AdminBlogForm post={editingBlog} onDone={handleBlogDone} />}
        {view === 'blog-taxonomy' && <AdminBlogTaxonomy onBack={() => setView('blogs')} />}
        {view === 'products' && <AdminProducts onEdit={handleEditProduct} onAdd={handleAddProduct} />}
        {view === 'product-form' && <AdminProductForm product={editingProduct} onDone={handleFormDone} />}
        {view === 'categories' && <AdminCategories />}
        {view === 'media' && <AdminMediaLibrary />}
        {view === 'catalogues' && <AdminCatalogues />}
        {view === 'quotes' && <AdminQuotes />}
        {view === 'settings' && <AdminSettings />}
        {view === 'database' && <AdminDatabase />}
      </main>
    </div>
  );
};

export default Admin;