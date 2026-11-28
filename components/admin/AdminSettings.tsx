import React, { useState, useEffect } from 'react';
import { Save, Upload, FileText, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';

const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({
    terms_url: '',
    policy_url: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/get_settings.php');
      const data = await res.json();
      if (typeof data === 'object') setSettings(prev => ({ ...prev, ...data }));
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchSettings(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(key);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload_image.php', {
        method: 'POST',
        headers: { 'X-Admin-Token': getToken() },
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setSettings(prev => ({ ...prev, [key]: data.url }));
        setStatus({ type: 'success', msg: `✅ File uploaded: ${data.url}` });
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      setStatus({ type: 'error', msg: `❌ Upload failed: ${err.message}` });
    } finally {
      setIsUploading(null);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/save_settings.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken() },
        body: JSON.stringify({
          terms_url: settings.terms_url,
          policy_url: settings.policy_url
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus({ type: 'success', msg: '✅ Documents updated successfully' });
      } else {
        throw new Error(data.error || 'Save failed');
      }
    } catch (err: any) {
      setStatus({ type: 'error', msg: `❌ Save failed: ${err.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  const docField = (label: string, key: string, description: string) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-50 text-bmk-blue rounded-lg"><FileText size={20} /></div>
        <div>
          <h3 className="font-bold text-slate-800">{label}</h3>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <div className="flex gap-3">
        <input type="text" value={settings[key] || ''} onChange={e => setSettings(p => ({ ...p, [key]: e.target.value }))}
          placeholder="Upload file or enter URL..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none" />
        <label className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${isUploading === key ? 'bg-slate-100 text-slate-400' : 'bg-slate-800 text-white hover:bg-black'}`}>
          <Upload size={14} /> {isUploading === key ? '...' : 'Upload PDF'}
          <input type="file" accept="application/pdf" className="hidden" onChange={e => handleUpload(e, key)} disabled={!!isUploading} />
        </label>
      </div>
      {settings[key] && (
        <p className="mt-2 text-[10px] text-green-600 font-medium truncate flex items-center gap-1">
          <CheckCircle size={10} /> Active link: {settings[key]}
        </p>
      )}
    </div>
  );

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Standard Term & Policy</h1>
        <p className="text-slate-500 text-sm mt-1">Manage official company documentation</p>
      </div>

      <div className="space-y-6">
        {docField('Standard Terms & Conditions', 'terms_url', 'General terms for all products and orders')}
        {docField('Company Policy', 'policy_url', 'Privacy, safety, and operational policies')}
      </div>

      {status && (
        <div className={`mt-8 p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {status.msg}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button onClick={handleSave} disabled={isSaving || isLoading}
          className="flex items-center gap-2 px-8 py-3 bg-bmk-blue text-white rounded-xl text-sm font-bold hover:opacity-90 transition-all shadow-lg shadow-bmk-blue/20">
          {isSaving ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
          {isSaving ? 'Saving Changes...' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;
