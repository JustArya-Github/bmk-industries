import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Package } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { Product } from '../../types';

interface Props {
  onEdit: (product: Product) => void;
  onAdd: () => void;
}

const AdminProducts: React.FC<Props> = ({ onEdit, onAdd }) => {
  const { products, deleteProduct } = useProducts();
  const [search, setSearch] = useState('');

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      deleteProduct(id);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-500 text-sm mt-1">{products.length} total products in catalogue</p>
        </div>
        <button onClick={onAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
          <Plus size={18} /> Add New Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-bmk-blue focus:outline-none bg-white" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Domain / Category</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-16 text-slate-400">
                  <Package size={40} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No products found</p>
                </td></tr>
              ) : filtered.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                      {product.image
                        ? <img src={product.image} alt={product.name} className="w-full h-full object-contain p-1" />
                        : <Package size={20} className="text-slate-300" />}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="font-semibold text-slate-800 max-w-xs">{product.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{product.description}</div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="text-xs font-bold text-bmk-orange uppercase">{product.domain}</div>
                    <div className="text-xs text-slate-500">{product.category}</div>
                  </td>
                  <td className="px-6 py-3 text-center">
                    {product.featured
                      ? <span className="bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold">Featured</span>
                      : <span className="text-slate-400 text-[10px]">Standard</span>}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => onEdit(product)}
                        className="p-2 text-slate-500 hover:text-bmk-blue hover:bg-blue-50 rounded-lg transition-all" title="Edit">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(product.id, product.name)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
