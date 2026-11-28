import React, { useState } from 'react';
import { Plus, Trash2, Layers, Globe } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';

const AdminCategories: React.FC = () => {
  const { products, categories, customDomains, addCategory, deleteCategory, addDomain, deleteDomain } = useProducts();
  const [newCatName, setNewCatName] = useState('');
  const [newCatDomain, setNewCatDomain] = useState('');
  const [newDomainName, setNewDomainName] = useState('');

  const PREFERRED_ORDER = [
    'Pressure Instrumentation',
    'Temperature Instrumentation',
    'Level Instrumentation',
    'Valves & Accessories',
    'Flameproof Products'
  ];

  const sortedDomains = [...customDomains].sort((a, b) => {
    const idxA = PREFERRED_ORDER.indexOf(a);
    const idxB = PREFERRED_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const handleAddCat = () => {
    if (!newCatName.trim() || !newCatDomain) return;
    addCategory(newCatName.trim(), newCatDomain);
    setNewCatName('');
  };

  const handleAddDomain = () => {
    if (!newDomainName.trim()) return;
    addDomain(newDomainName.trim());
    setNewDomainName('');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Categories & Domains</h1>
        <p className="text-slate-500 text-sm mt-1">Manage product hierarchy — saved directly to MySQL</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Add Domain */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Globe size={18} className="text-purple-600" /> Add New Domain (Parent)
          </h2>
          <div className="flex gap-3">
            <input type="text" value={newDomainName} onChange={e => setNewDomainName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddDomain()}
              placeholder="e.g. Flow Instrumentation"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-purple-500 focus:outline-none" />
            <button onClick={handleAddDomain}
              className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all whitespace-nowrap">
              <Plus size={15} /> Add
            </button>
          </div>
        </div>

        {/* Add Category */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Layers size={18} className="text-emerald-600" /> Add New Category (Child)
          </h2>
          <div className="space-y-3">
            <select value={newCatDomain} onChange={e => setNewCatDomain(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none bg-white">
              <option value="">Select parent domain...</option>
              {sortedDomains.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <div className="flex gap-3">
              <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddCat()}
                placeholder="e.g. Wireless Transmitters"
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none" />
              <button onClick={handleAddCat}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all whitespace-nowrap">
                <Plus size={15} /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Domains & Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {sortedDomains.map(domain => {
          const domainCats = categories.filter(c => c.domain === domain);
          const productCount = products.filter(p => p.domain === domain).length;
          return (
            <div key={domain} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-start">
                <div>
                  <div className="font-bold text-slate-700 text-sm">{domain}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{productCount} products · {domainCats.length} categories</div>
                </div>
                <button onClick={() => { if (window.confirm(`Delete domain "${domain}"?`)) deleteDomain(domain); }}
                  className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                {domainCats.length === 0
                  ? <p className="text-xs text-slate-400 italic text-center py-4">No categories yet</p>
                  : domainCats.map(cat => {
                    const catProducts = products.filter(p => p.category === cat.name).length;
                    return (
                      <div key={cat.name} className="flex justify-between items-center px-3 py-2 bg-slate-50 rounded-lg border border-slate-100 group">
                        <div>
                          <span className="text-sm text-slate-700 font-medium">{cat.name}</span>
                          <span className="text-xs text-slate-400 ml-2">({catProducts})</span>
                        </div>
                        <button onClick={() => { if (window.confirm(`Delete category "${cat.name}"?`)) deleteCategory(cat.name); }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-all">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCategories;
