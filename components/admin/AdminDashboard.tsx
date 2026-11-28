import React, { useState, useEffect } from 'react';
import { Package, Layers, Image as ImageIcon, Database, BookOpen, PlusCircle } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { blogService } from '../../services/blogService';

interface Props { onNavigate: (view: string) => void; }

const AdminDashboard: React.FC<Props> = ({ onNavigate }) => {
  const { products, categories, customDomains } = useProducts();
  const featured = products.filter(p => p.featured).length;
  const [blogCount, setBlogCount] = useState(0);

  useEffect(() => {
    blogService.getPosts({ limit: 1 }).then(res => {
      setBlogCount(res.total || 0);
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Products', value: products.length, icon: Package, color: 'bg-bmk-blue', view: 'products' },
    { label: 'Blog Articles', value: blogCount, icon: BookOpen, color: 'bg-indigo-600', view: 'blogs' },
    { label: 'Categories', value: categories.length, icon: Layers, color: 'bg-emerald-600', view: 'categories' },
    { label: 'Domains', value: customDomains.length, icon: Database, color: 'bg-purple-600', view: 'categories' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome to BMK Industries Admin Panel</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map(card => (
          <button key={card.label} onClick={() => onNavigate(card.view)}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-left hover:shadow-md transition-all group">
            <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <card.icon size={22} className="text-white" />
            </div>
            <div className="text-3xl font-bold text-slate-800">{card.value}</div>
            <div className="text-sm text-slate-500 mt-1">{card.label}</div>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-700 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => onNavigate('blog-form')}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-all">
            <PlusCircle size={16} /> Write Blog Article
          </button>
          <button onClick={() => onNavigate('product-form')}
            className="flex items-center gap-2 px-5 py-2.5 bg-bmk-blue text-white rounded-lg text-sm font-medium hover:opacity-90 transition-all">
            <Package size={16} /> Add New Product
          </button>
          <button onClick={() => onNavigate('categories')}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-all">
            <Layers size={16} /> Product Categories
          </button>
          <button onClick={() => onNavigate('media')}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-all">
            <ImageIcon size={16} /> Media Library
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
