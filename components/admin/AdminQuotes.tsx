import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Mail, Phone, Building2, Package, MessageSquare, Clock, CheckCircle2, Archive, Loader, InboxIcon } from 'lucide-react';

interface QuoteRequest {
  id: number;
  product_id: string | null;
  product_name: string | null;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  status: 'new' | 'in_progress' | 'completed' | 'archived';
  created_at: string;
  updated_at: string;
}

const getToken = () => sessionStorage.getItem('bmk_admin_token') || '';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new:         { label: 'New',         color: 'bg-blue-100 text-blue-700 border-blue-200',    icon: InboxIcon },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
  completed:   { label: 'Completed',   color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  archived:    { label: 'Archived',    color: 'bg-slate-100 text-slate-500 border-slate-200', icon: Archive },
};

const AdminQuotes: React.FC = () => {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchQuotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/get_quotes.php', {
        headers: { 'X-Admin-Token': getToken() },
      });
      const data = await res.json();
      if (Array.isArray(data)) setQuotes(data);
    } catch {
      setQuotes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchQuotes(); }, [fetchQuotes]);

  const handleStatusChange = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch('/api/get_quotes.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': getToken() },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setQuotes(prev => prev.map(q => q.id === id ? { ...q, status: newStatus as QuoteRequest['status'] } : q));
      }
    } catch { /* ignore */ } finally {
      setUpdatingId(null);
    }
  };

  // Group quotes by customer (same email = same customer)
  const filtered = filter === 'all' ? quotes : quotes.filter(q => q.status === filter);

  // Count by status for tab badges
  const counts = quotes.reduce<Record<string, number>>((acc, q) => {
    acc[q.status] = (acc[q.status] || 0) + 1;
    return acc;
  }, {});

  const tabs = [
    { key: 'all', label: 'All Requests', count: quotes.length },
    { key: 'new', label: 'New', count: counts.new || 0 },
    { key: 'in_progress', label: 'In Progress', count: counts.in_progress || 0 },
    { key: 'completed', label: 'Completed', count: counts.completed || 0 },
    { key: 'archived', label: 'Archived', count: counts.archived || 0 },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quote Requests</h1>
          <p className="text-slate-500 text-sm mt-1">All quotation requests submitted via the website</p>
        </div>
        <button
          onClick={fetchQuotes}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-all"
        >
          <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              filter === tab.key
                ? 'bg-bmk-blue text-white border-bmk-blue shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-bmk-blue/40'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                filter === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader size={32} className="text-bmk-blue animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <InboxIcon size={40} className="text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No quote requests found</p>
          <p className="text-slate-400 text-sm mt-1">Submissions will appear here once customers fill the form</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(q => {
            const statusCfg = STATUS_CONFIG[q.status] || STATUS_CONFIG.new;
            const StatusIcon = statusCfg.icon;
            const isExpanded = expandedId === q.id;

            return (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all"
              >
                {/* Row header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : q.id)}
                  className="w-full text-left px-6 py-4 flex items-center gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  {/* Status badge */}
                  <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border shrink-0 ${statusCfg.color}`}>
                    <StatusIcon size={11} />
                    {statusCfg.label}
                  </span>

                  {/* Customer info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-bold text-slate-800 text-sm">{q.name}</span>
                      {q.company && q.company !== 'N/A' && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Building2 size={11} /> {q.company}
                        </span>
                      )}
                      {q.product_name && (
                        <span className="text-xs text-bmk-blue flex items-center gap-1 font-medium">
                          <Package size={11} /> {q.product_name}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-0.5 flex-wrap">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Mail size={10} /> {q.email}
                      </span>
                      {q.phone && q.phone !== 'N/A' && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Phone size={10} /> {q.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Date */}
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(q.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short', year: 'numeric'
                    })}
                  </span>

                  {/* Expand indicator */}
                  <span className="text-slate-300 text-lg shrink-0">{isExpanded ? '▲' : '▼'}</span>
                </button>

                {/* Expanded detail panel */}
                {isExpanded && (
                  <div className="border-t border-slate-100 px-6 py-5 bg-slate-50/40 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Details</p>
                        <div className="space-y-1 text-sm text-slate-700">
                          <p><span className="font-medium">Name:</span> {q.name}</p>
                          <p><span className="font-medium">Email:</span> <a href={`mailto:${q.email}`} className="text-bmk-blue hover:underline">{q.email}</a></p>
                          <p><span className="font-medium">Phone:</span> {q.phone}</p>
                          <p><span className="font-medium">Company:</span> {q.company}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Product Requested</p>
                        <div className="space-y-1 text-sm text-slate-700">
                          {q.product_name ? (
                            <>
                              <p><span className="font-medium">Product:</span> {q.product_name}</p>
                              {q.product_id && <p><span className="font-medium">ID:</span> <code className="text-xs bg-slate-100 px-1 rounded">{q.product_id}</code></p>}
                            </>
                          ) : (
                            <p className="text-slate-400 italic">General enquiry (no specific product)</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {q.message && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                          <MessageSquare size={10} /> Message / Requirements
                        </p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap bg-white border border-slate-200 rounded-lg p-3">
                          {q.message}
                        </p>
                      </div>
                    )}

                    {/* Status changer */}
                    <div className="flex items-center gap-3 pt-1">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">Update Status:</p>
                      <div className="flex gap-2 flex-wrap">
                        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                          const Icon = cfg.icon;
                          const isActive = q.status === key;
                          return (
                            <button
                              key={key}
                              onClick={() => !isActive && handleStatusChange(q.id, key)}
                              disabled={isActive || updatingId === q.id}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                isActive
                                  ? cfg.color + ' cursor-default'
                                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-700'
                              }`}
                            >
                              {updatingId === q.id ? <Loader size={11} className="animate-spin" /> : <Icon size={11} />}
                              {cfg.label}
                            </button>
                          );
                        })}
                      </div>
                      <a
                        href={`mailto:${q.email}?subject=Re: Your Quotation Request - ${q.product_name || 'BMK Industries'}`}
                        className="ml-auto flex items-center gap-1.5 px-4 py-1.5 bg-bmk-blue text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all"
                      >
                        <Mail size={12} /> Reply by Email
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminQuotes;
