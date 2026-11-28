import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, FileText, Eye, CheckCircle2, Clock, FileEdit, Tags, ExternalLink, Copy } from 'lucide-react';
import { blogService, BlogPost, BlogCategory } from '../../services/blogService';

interface Props {
  onEdit: (post: BlogPost) => void;
  onAdd: () => void;
  onManageTaxonomy: () => void;
  onPreview: (slug: string) => void;
}

const AdminBlogs: React.FC<Props> = ({ onEdit, onAdd, onManageTaxonomy, onPreview }) => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, scheduled: 0 });
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchBlogData = async () => {
    setIsLoading(true);
    try {
      const [postRes, catRes] = await Promise.all([
        blogService.getPosts({ status: selectedStatus, category: selectedCategory, search }),
        blogService.getCategories(),
      ]);
      setPosts(postRes.posts || []);
      if (postRes.stats) {
        setStats({
          total: Number(postRes.stats.total || 0),
          published: Number(postRes.stats.published || 0),
          draft: Number(postRes.stats.draft || 0),
          scheduled: Number(postRes.stats.scheduled || 0),
        });
      }
      setCategories(catRes || []);
    } catch (err: any) {
      console.error('Failed to load blogs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogData();
  }, [selectedStatus, selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBlogData();
  };

  const handleDelete = async (id: number, title: string) => {
    if (window.confirm(`Delete article "${title}"? This cannot be undone.`)) {
      try {
        await blogService.deletePost(id);
        setPosts(prev => prev.filter(p => p.id !== id));
        fetchBlogData();
      } catch (err: any) {
        alert('Failed to delete post: ' + err.message);
      }
    }
  };

  const handleDuplicate = async (post: BlogPost) => {
    try {
      const clone = {
        ...post,
        title: `${post.title} (Copy)`,
        slug: `${post.slug}-copy-${Date.now()}`,
        status: 'draft' as const,
        tag_ids: post.tags?.map(t => t.id) || [],
      };
      delete (clone as any).id;
      delete (clone as any).created_at;
      delete (clone as any).updated_at;
      const res = await blogService.createPost(clone);
      if (res.success) {
        fetchBlogData();
      }
    } catch (err: any) {
      alert('Failed to duplicate post: ' + err.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full text-xs font-medium"><CheckCircle2 size={12} /> Published</span>;
      case 'scheduled':
        return <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full text-xs font-medium"><Clock size={12} /> Scheduled</span>;
      case 'draft':
      default:
        return <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full text-xs font-medium"><FileEdit size={12} /> Draft</span>;
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Blog Management</h1>
          <p className="text-slate-500 text-sm mt-1">Create, edit, publish, and optimize technical articles & guides</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onManageTaxonomy}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-all shadow-sm"
          >
            <Tags size={16} /> Categories & Tags
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            <Plus size={18} /> New Blog Post
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Articles</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Published</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.published}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Drafts</div>
          <div className="text-2xl font-bold text-slate-700 mt-1">{stats.draft}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Scheduled</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.scheduled}</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by title, keyword, or excerpt..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:border-bmk-blue focus:outline-none bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="scheduled">Scheduled</option>
          </select>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:border-bmk-blue focus:outline-none bg-white"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Article</th>
                <th className="px-6 py-4">Category / Tags</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Views</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">Loading articles...</td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <FileText size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No blog posts found</p>
                    <button onClick={onAdd} className="mt-3 text-xs text-bmk-blue font-bold hover:underline">
                      Create your first article
                    </button>
                  </td>
                </tr>
              ) : (
                posts.map(post => (
                  <tr key={post.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {post.featured_image ? (
                          <img src={post.featured_image} alt="" className="w-14 h-10 object-cover rounded-md border border-slate-200 flex-shrink-0" />
                        ) : (
                          <div className="w-14 h-10 bg-slate-100 rounded-md border border-slate-200 flex items-center justify-center flex-shrink-0 text-slate-400">
                            <FileText size={16} />
                          </div>
                        )}
                        <div className="max-w-md">
                          <div className="font-semibold text-slate-800 line-clamp-1 hover:text-bmk-blue cursor-pointer" onClick={() => onEdit(post)}>
                            {post.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 truncate">
                            /{post.slug}
                          </div>
                          {Boolean(post.is_featured) && (
                            <span className="inline-block bg-blue-50 text-bmk-blue border border-blue-200 text-[10px] px-1.5 py-0.2 rounded font-bold mt-1">Featured</span>
                          )}
                          {Boolean(post.is_pinned) && (
                            <span className="inline-block bg-purple-50 text-purple-700 border border-purple-200 text-[10px] px-1.5 py-0.2 rounded font-bold mt-1 ml-1">Pinned</span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-xs font-semibold text-slate-700">
                        {post.category_name || <span className="text-slate-400 italic">Uncategorized</span>}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {post.tags && post.tags.slice(0, 3).map(t => (
                          <span key={t.id} className="bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.5 rounded">
                            #{t.name}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      {getStatusBadge(post.status)}
                    </td>

                    <td className="px-6 py-4 text-center text-slate-600 font-mono text-xs">
                      <span className="inline-flex items-center gap-1"><Eye size={12} className="text-slate-400" /> {post.view_count || 0}</span>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Draft'}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => onPreview(post.slug)}
                          className="p-1.5 text-slate-400 hover:text-bmk-blue hover:bg-blue-50 rounded-md transition-all"
                          title="Preview Blog"
                        >
                          <ExternalLink size={15} />
                        </button>
                        <button
                          onClick={() => handleDuplicate(post)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-all"
                          title="Duplicate Article"
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          onClick={() => onEdit(post)}
                          className="p-1.5 text-slate-500 hover:text-bmk-blue hover:bg-blue-50 rounded-md transition-all"
                          title="Edit"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id, post.title)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminBlogs;
