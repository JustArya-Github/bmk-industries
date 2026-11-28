import React, { useState } from 'react';
import { Database, RefreshCw, AlertTriangle, CheckCircle, DatabaseZap } from 'lucide-react';

const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';

const AdminDatabase: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  const handleAction = async (action: 'seed' | 'reset_seed') => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/seed_database.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': getToken(),
        },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus({
          type: 'success',
          msg: `${data.message || 'Action completed successfully.'} Page will reload shortly...`,
        });
        // Clear local storage and reload page to pull fresh database data
        localStorage.removeItem('bmk_products');
        localStorage.removeItem('bmk_categories');
        localStorage.removeItem('bmk_domains');
        setTimeout(() => {
          window.location.reload();
        }, 2500);
      } else {
        throw new Error(data.error || 'Server error occurred.');
      }
    } catch (err: any) {
      setStatus({ type: 'error', msg: `❌ Seeding failed: ${err.message}` });
    } finally {
      setLoading(false);
      setShowConfirm(false);
      setConfirmInput('');
    }
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Database className="text-bmk-blue" />
          Database Control Panel
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Initialize, sync, or reset the MySQL database tables with dummy/initial data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Soft Sync Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-50 text-bmk-blue rounded-lg">
                <RefreshCw size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Sync Dummy Products</h3>
                <p className="text-xs text-slate-500">Incremental Synchronization</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Loads dummy domains, categories, and products from <code className="bg-slate-100 px-1 py-0.5 rounded text-xs">products.json</code> and inserts them into the database. Existing records are updated but <strong>not</strong> deleted.
            </p>
          </div>
          <button
            onClick={() => handleAction('seed')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-black transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={16} /> : <RefreshCw size={16} />}
            Sync Dummy Data
          </button>
        </div>

        {/* Full Reset Card */}
        <div className="bg-white p-6 rounded-xl border border-red-200 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -mr-16 -mt-16 -z-0 opacity-50" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
                <DatabaseZap size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Full Database Reset & Seed</h3>
                <p className="text-xs text-red-600 font-semibold">Destructive Action</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Drops all database tables, runs the clean <code className="bg-slate-100 px-1 py-0.5 rounded text-xs">bmk_industries.sql</code> schema, and imports all default products, categories, and site settings.
            </p>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            disabled={loading}
            className="relative z-10 w-full flex items-center justify-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-all disabled:opacity-50 shadow-md shadow-red-200"
          >
            <DatabaseZap size={16} />
            Reset & Seed Database
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 p-6">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertTriangle size={28} />
              <h3 className="text-lg font-bold">Are you absolutely sure?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              This will delete all current products, custom domains, categories, and settings from the database. This action is irreversible.
            </p>
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                Type <span className="font-mono text-red-600 select-all">RESET</span> to confirm:
              </label>
              <input
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder="RESET"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-red-500 focus:outline-none font-mono uppercase"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowConfirm(false);
                  setConfirmInput('');
                }}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction('reset_seed')}
                disabled={confirmInput !== 'RESET' || loading}
                className="px-5 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Alert */}
      {status && (
        <div
          className={`mt-8 p-4 rounded-xl flex items-center gap-3 text-sm font-medium border ${
            status.type === 'success'
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {status.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
          {status.msg}
        </div>
      )}
    </div>
  );
};

export default AdminDatabase;
