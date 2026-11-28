import React, { useState, useEffect, useCallback } from 'react';
import { Upload, Trash2, RefreshCw, Image as ImageIcon, Copy, CheckCircle, FileText } from 'lucide-react';

interface ServerImage { name: string; url: string; size: number; }

const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';
const fmtSize = (bytes: number) => bytes < 1024 ? `${bytes}B` : bytes < 1048576 ? `${(bytes/1024).toFixed(1)}KB` : `${(bytes/1048576).toFixed(1)}MB`;

const AdminMediaLibrary: React.FC = () => {
  const [images, setImages] = useState<ServerImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/list_images.php');
      const data = await res.json();
      if (Array.isArray(data)) setImages(data);
    } catch { setImages([]); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchImages(); }, [fetchImages]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setIsUploading(true);
    setStatusMsg(null);
    let uploaded = 0;
    for (const f of files) {
      const file = f as File;
      const isPdf = file.type === 'application/pdf';
      const limit = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > limit) continue;
      const fd = new FormData();
      fd.append('image', file);
      try {
        await fetch('/api/upload_image.php', {
          method: 'POST',
          headers: { 'X-Admin-Token': getToken() },
          body: fd,
        });
        uploaded++;
      } catch {}
    }
    setIsUploading(false);
    setStatusMsg({ type: 'success', msg: `✅ ${uploaded} of ${files.length} files uploaded successfully` });
    fetchImages();
    e.target.value = '';
  };

  const handleDelete = async (img: ServerImage) => {
    if (!window.confirm(`Delete "${img.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch('/api/delete_image.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken() },
        body: JSON.stringify({ filename: img.name }),
      });
      const data = await res.json();
      if (data.success) {
        setImages(prev => prev.filter(i => i.name !== img.name));
        setStatusMsg({ type: 'success', msg: `✅ "${img.name}" deleted` });
      } else {
        setStatusMsg({ type: 'error', msg: `❌ ${data.error}` });
      }
    } catch {
      setStatusMsg({ type: 'error', msg: '❌ Network error while deleting' });
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    });
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Media Library</h1>
          <p className="text-slate-500 text-sm mt-1">{images.length} files stored on server</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchImages} disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} /> Refresh
          </button>
          <label className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-all ${isUploading ? 'bg-slate-200 text-slate-400' : 'bg-bmk-blue text-white hover:opacity-90'}`}>
            <Upload size={16} /> {isUploading ? 'Uploading...' : 'Upload Files'}
            <input type="file" multiple accept="image/*,application/pdf" className="hidden" disabled={isUploading} onChange={handleUpload} />
          </label>
        </div>
      </div>

      {/* Status */}
      {statusMsg && (
        <div className={`mb-6 flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-medium ${statusMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {statusMsg.type === 'success' ? <CheckCircle size={16} /> : null}
          {statusMsg.msg}
        </div>
      )}

      {/* Upload Zone */}
      <label className={`block mb-8 border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${isUploading ? 'border-bmk-blue bg-blue-50' : 'border-slate-300 hover:border-bmk-blue hover:bg-blue-50/30'}`}>
        <div className="flex justify-center gap-4 mb-3">
          <ImageIcon size={40} className="text-slate-300" />
          <FileText size={40} className="text-slate-300" />
        </div>
        <p className="text-sm font-semibold text-slate-500">Drop files here or click to upload</p>
        <p className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP, SVG, PDF — Max 10 MB each</p>
        <input type="file" multiple accept="image/*,application/pdf" className="hidden" disabled={isUploading} onChange={handleUpload} />
      </label>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24 text-slate-400">
          <RefreshCw size={32} className="animate-spin" />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-24 border-2 border-dashed border-slate-200 rounded-xl">
          <ImageIcon size={48} className="mx-auto text-slate-200 mb-4" />
          <p className="font-bold text-slate-400">No images uploaded yet</p>
          <p className="text-sm text-slate-400 mt-1">Upload images to manage your media library</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {images.map(img => (
            <div key={img.name} className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-bmk-blue/30 transition-all">
              {/* Image */}
              <div className="aspect-square bg-slate-50 flex items-center justify-center p-2 overflow-hidden">
                {img.url.toLowerCase().endsWith('.pdf') ? (
                  <div className="flex flex-col items-center gap-2">
                    <FileText size={48} className="text-red-500" />
                    <span className="text-[10px] font-bold text-slate-400">PDF DOCUMENT</span>
                  </div>
                ) : (
                  <img src={img.url} alt={img.name} className="w-full h-full object-contain" loading="lazy" />
                )}
              </div>
              {/* Info */}
              <div className="px-2 py-2 border-t border-slate-100">
                <p className="text-[10px] text-slate-500 truncate font-medium" title={img.name}>{img.name}</p>
                <p className="text-[9px] text-slate-400">{fmtSize(img.size)}</p>
              </div>
              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                <button onClick={() => handleCopy(img.url)}
                  className="w-full py-1.5 bg-white text-slate-800 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-all">
                  {copiedUrl === img.url ? <><CheckCircle size={11} /> COPIED!</> : <><Copy size={11} /> COPY URL</>}
                </button>
                <button onClick={() => handleDelete(img)}
                  className="w-full py-1.5 bg-red-600 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 hover:bg-red-700 transition-all">
                  <Trash2 size={11} /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMediaLibrary;
