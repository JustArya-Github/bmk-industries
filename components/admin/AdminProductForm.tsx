import React, { useState } from 'react';
import { Save, ArrowLeft, Upload, Image as ImageIcon, X, AlertCircle, CheckCircle } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { Product, ProductDomain } from '../../types';
import { DOMAIN_STRUCTURE } from '../../constants';

interface Props {
  product: Partial<Product> | null;
  onDone: () => void;
}

const AdminProductForm: React.FC<Props> = ({ product: initialProduct, onDone }) => {
  const { products, categories, customDomains, addProduct, updateProduct } = useProducts();
  const isEditing = !!initialProduct?.id && products.some(p => p.id === initialProduct.id);

  const [form, setForm] = useState<Partial<Product>>(initialProduct ?? {
    id: `prod_${Date.now()}`,
    name: '', domain: ProductDomain.PRESSURE, category: '',
    description: '', longDescription: '', image: '',
    specs: [], features: [], applications: [],
    specTable: {}, technicalSpecification: '', featured: false, datasheetUrl: '',
  });

  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const arr2str = (a?: string[]) => (a ?? []).join('\n');
  const str2arr = (s: string) => s.split('\n').map(x => x.trim()).filter(Boolean);
  const specTable2str = (t?: Record<string, string>) =>
    Object.entries(t ?? {}).map(([k, v]) => `${k}: ${v}`).join('\n');
  const str2specTable = (s: string) => {
    const t: Record<string, string> = {};
    s.split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx > 0) t[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    });
    return t;
  };

  const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'image' | 'datasheetUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf';
    const limit = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > limit) { setStatus({ type: 'error', msg: `${isPdf ? 'PDF' : 'Image'} must be under ${isPdf ? '10' : '5'} MB` }); return; }

    setIsUploading(true); setStatus(null);
    try {
      const fd = new FormData();
      fd.append('image', file); // API expects 'image' key regardless of type
      const res = await fetch('/api/upload_image.php', {
        method: 'POST',
        headers: { 'X-Admin-Token': getToken() },
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setForm(f => ({ ...f, [fieldName]: data.url }));
        setStatus({ type: 'success', msg: `✅ ${isPdf ? 'PDF' : 'Image'} uploaded: ${data.url}` });
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      setStatus({ type: 'error', msg: `❌ Upload failed: ${err.message}` });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) { setStatus({ type: 'error', msg: '❌ Product name is required.' }); return; }
    if (!form.category)     { setStatus({ type: 'error', msg: '❌ Please select a category.' }); return; }

    const p = { ...form, id: form.id || `prod_${Date.now()}` } as Product;
    if (isEditing) { updateProduct(p); } else { addProduct(p); }
    setStatus({ type: 'success', msg: `✅ Product ${isEditing ? 'updated' : 'added'} and saved to MySQL!` });
    setTimeout(onDone, 1200);
  };

  const field = (label: string, children: React.ReactNode) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  );

  const input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className={`w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-bmk-blue focus:outline-none focus:ring-1 focus:ring-bmk-blue/20 ${props.className ?? ''}`} />
  );

  const textarea = (rows: number, props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea rows={rows} {...props} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-bmk-blue focus:outline-none focus:ring-1 focus:ring-bmk-blue/20 font-mono" />
  );

  const allDomains = [...new Set([...customDomains, ...DOMAIN_STRUCTURE.map(d => d.name)])];

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onDone} className="p-2 rounded-lg hover:bg-slate-200 text-slate-600 transition-all">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEditing ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-slate-500 text-sm mt-0.5">All changes save directly to MySQL database</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-5 pb-3 border-b border-slate-100">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {field('Product Name *', input({ required: true, value: form.name ?? '', onChange: e => setForm(f => ({ ...f, name: e.target.value })) }))}
            {field('Category *',
              <select value={form.category ?? ''} onChange={e => {
                const cat = categories.find(c => c.name === e.target.value);
                const ds = DOMAIN_STRUCTURE.find(d => (d.categories as readonly string[]).includes(e.target.value));
                setForm(f => ({ ...f, category: e.target.value, domain: (cat?.domain || ds?.name || f.domain) as ProductDomain }));
              }} className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:border-bmk-blue focus:outline-none bg-white">
                <option value="">Select a category</option>
                {allDomains.map(d => (
                  <optgroup key={d} label={d}>
                    {DOMAIN_STRUCTURE.find(ds => ds.name === d)?.categories.map(c =>
                      <option key={c} value={c}>{c}</option>)}
                    {categories.filter(c => c.domain === d).map(c =>
                      <option key={c.name} value={c.name}>{c.name}</option>)}
                  </optgroup>
                ))}
              </select>
            )}
            {field('Domain (auto-set)', input({ disabled: true, value: form.domain ?? '', className: 'bg-slate-50 text-slate-400 cursor-not-allowed' }))}
            {field('Featured Product',
              <label className="flex items-center gap-3 cursor-pointer mt-1">
                <input type="checkbox" checked={form.featured ?? false} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 text-bmk-orange focus:ring-bmk-orange" />
                <span className="text-sm text-slate-600">Mark as Featured on homepage</span>
              </label>
            )}
          </div>
        </div>

        {/* Descriptions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-5 pb-3 border-b border-slate-100">Descriptions</h2>
          <div className="space-y-5">
            {field('Short Description *', textarea(2, { required: true, value: form.description ?? '', onChange: e => setForm(f => ({ ...f, description: e.target.value })), placeholder: 'Appears on product cards in the catalogue' }))}
            {field('Full Description', textarea(4, { value: form.longDescription ?? '', onChange: e => setForm(f => ({ ...f, longDescription: e.target.value })), placeholder: 'Detailed description for the product detail page' }))}
            {field('Technical Specification (Text)', textarea(3, { value: form.technicalSpecification ?? '', onChange: e => setForm(f => ({ ...f, technicalSpecification: e.target.value })), placeholder: 'General technical overview...' }))}
          </div>
        </div>

        {/* Image */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-5 pb-3 border-b border-slate-100">Product Image</h2>
          <div className="flex flex-col sm:flex-row gap-5">
            {form.image && (
              <div className="relative w-32 h-32 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                <img src={form.image} alt="Preview" className="w-full h-full object-contain p-2" />
                <button type="button" onClick={() => setForm(f => ({ ...f, image: '' }))}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                  <X size={10} />
                </button>
              </div>
            )}
            <div className="flex-1 space-y-3">
              {field('Image URL',
                <div className="flex gap-2">
                  {input({ type: 'text', placeholder: 'images/products/...', value: form.image ?? '', onChange: e => setForm(f => ({ ...f, image: e.target.value })) })}
                  <label className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border cursor-pointer transition-all flex-shrink-0 ${isUploading ? 'bg-slate-100 text-slate-400' : 'bg-bmk-blue text-white hover:opacity-90'}`}>
                    <Upload size={15} /> {isUploading ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" disabled={isUploading} onChange={e => handleFileUpload(e, 'image')} />
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Specs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-700 mb-5 pb-3 border-b border-slate-100">Specifications & Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {field('Features (one per line)', textarea(5, { value: arr2str(form.features), onChange: e => setForm(f => ({ ...f, features: str2arr(e.target.value) })), placeholder: 'All SS construction\nIP67 protection' }))}
            {field('Applications (one per line)', textarea(5, { value: arr2str(form.applications), onChange: e => setForm(f => ({ ...f, applications: str2arr(e.target.value) })), placeholder: 'Oil & Gas\nChemical Plants' }))}
            {field('Card Specs (one per line)', textarea(5, { value: arr2str(form.specs), onChange: e => setForm(f => ({ ...f, specs: str2arr(e.target.value) })), placeholder: 'Range: 0-100 bar\nAccuracy: ±1%' }))}
            {field('Spec Table (Key: Value, one per line)', textarea(5, { value: specTable2str(form.specTable), onChange: e => setForm(f => ({ ...f, specTable: str2specTable(e.target.value) })), placeholder: 'Material: SS316\nConnection: 1/2" NPT' }))}
          </div>
          {field('Datasheet URL (PDF)', 
            <div className="flex gap-2">
              {input({ type: 'text', placeholder: 'images/products/... or https://...', value: form.datasheetUrl ?? '', onChange: e => setForm(f => ({ ...f, datasheetUrl: e.target.value })) })}
              <label className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border cursor-pointer transition-all flex-shrink-0 ${isUploading ? 'bg-slate-100 text-slate-400' : 'bg-bmk-blue text-white hover:opacity-90'}`}>
                <Upload size={15} /> {isUploading ? 'Uploading...' : 'Upload PDF'}
                <input type="file" accept="application/pdf" className="hidden" disabled={isUploading} onChange={e => handleFileUpload(e, 'datasheetUrl')} />
              </label>
            </div>
          )}
        </div>

        {/* Status */}
        {status && (
          <div className={`flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-medium ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            {status.msg}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pb-8">
          <button type="button" onClick={onDone}
            className="px-6 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
            Cancel
          </button>
          <button type="submit"
            className="flex items-center gap-2 px-8 py-2.5 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
            <Save size={16} /> {isEditing ? 'Update Product' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
