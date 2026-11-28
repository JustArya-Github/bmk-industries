import React, { useState, useEffect } from 'react';
import { Plus, Trash2, FileText, Upload, Save, RefreshCw, CheckCircle, ExternalLink } from 'lucide-react';

interface Catalogue {
  id: number;
  title: string;
  file_url: string;
  created_at: string;
}

const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';

const AdminCatalogues: React.FC = () => {
  const [catalogues, setCatalogues] = useState<Catalogue[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const fetchCatalogues = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/get_catalogues.php');
      const data = await res.json();
      if (Array.isArray(data)) setCatalogues(data);
    } catch {
      setCatalogues([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchCatalogues(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setStatus({ type: 'error', msg: 'Please select a PDF file' });
      return;
    }

    setIsUploading(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append('image', file); // API expects 'image'
      const res = await fetch('/api/upload_image.php', {
        method: 'POST',
        headers: { 'X-Admin-Token': getToken() },
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setNewUrl(data.url);
        setStatus({ type: 'success', msg: '✅ PDF uploaded successfully' });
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

  const handleSave = async () => {
    if (!newTitle.trim() || !newUrl.trim()) return;
    setIsSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/save_catalogue.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken() },
        body: JSON.stringify({ title: newTitle.trim(), file_url: newUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setNewTitle('');
        setNewUrl('');
        setStatus({ type: 'success', msg: '✅ Catalogue saved to database' });
        fetchCatalogues();
      } else {
        throw new Error(data.error || 'Save failed');
      }
    } catch (err: any) {
      setStatus({ type: 'error', msg: `❌ Save failed: ${err.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this catalogue entry?')) return;
    try {
      const res = await fetch('/api/delete_catalogue.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken() },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setCatalogues(prev => prev.filter(c => c.id !== id));
      }
    } catch {}
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Catalogues & Brochures</h1>
        <p className="text-slate-500 text-sm mt-1">Manage downloadable PDF brochures for your customers</p>
      </div>

      {/* Add New */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 max-w-4xl">
        <h2 className="text-base font-bold text-slate-700 mb-4 flex items-center gap-2">
          <Plus size={18} className="text-bmk-blue" /> Add New Catalogue
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Catalogue Title</label>
            <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)}
              placeholder="e.g. BMK Pressure Instrumentation 2024"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">PDF File</label>
            <div className="flex gap-2">
              <input type="text" value={newUrl} onChange={e => setNewUrl(e.target.value)}
                placeholder="Upload file or enter URL..."
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none" />
              <label className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${isUploading ? 'bg-slate-100 text-slate-400' : 'bg-slate-800 text-white hover:bg-black'}`}>
                <Upload size={14} /> {isUploading ? '...' : 'Upload'}
                <input type="file" accept="application/pdf" className="hidden" onChange={handleUpload} disabled={isUploading} />
              </label>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={handleSave} disabled={isSaving || !newTitle || !newUrl}
            className="flex items-center gap-2 px-6 py-2.5 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
            <Save size={16} /> {isSaving ? 'Saving...' : 'Add to Database'}
          </button>
        </div>
      </div>

      {status && (
        <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {status.msg}
        </div>
      )}

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-700">Active Catalogues</h2>
          <button onClick={fetchCatalogues} className="p-2 text-slate-400 hover:text-bmk-blue transition-colors">
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">File URL</th>
                <th className="px-6 py-4">Date Added</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400">Loading...</td></tr>
              ) : catalogues.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 italic">No catalogues found in database</td></tr>
              ) : catalogues.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-50 text-red-600 rounded-lg"><FileText size={16} /></div>
                      <span className="text-sm font-bold text-slate-700">{c.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <a href={`/${c.file_url}`} target="_blank" rel="noreferrer" className="text-xs text-bmk-blue hover:underline flex items-center gap-1">
                      {c.file_url} <ExternalLink size={10} />
                    </a>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-300 hover:text-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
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

export default AdminCatalogues;
