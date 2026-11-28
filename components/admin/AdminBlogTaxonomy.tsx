import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Edit2, Trash2, FolderPlus, Tag as TagIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { blogService, BlogCategory, BlogTag } from '../../services/blogService';

interface Props {
  onBack: () => void;
}

const AdminBlogTaxonomy: React.FC<Props> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'tags'>('categories');
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Category Edit State
  const [catForm, setCatForm] = useState<Partial<BlogCategory>>({
    name: '',
    slug: '',
    description: '',
    seo_title: '',
    meta_description: '',
  });
  const [editingCatId, setEditingCatId] = useState<number | null>(null);

  // Tag Edit State
  const [tagForm, setTagForm] = useState<Partial<BlogTag>>({
    name: '',
    slug: '',
    seo_title: '',
    meta_description: '',
  });
  const [editingTagId, setEditingTagId] = useState<number | null>(null);

  const loadData = async () => {
    try {
      const [cats, tgs] = await Promise.all([
        blogService.getCategories(),
        blogService.getTags(),
      ]);
      setCategories(cats || []);
      setTags(tgs || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Category Actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name?.trim()) return;

    try {
      if (editingCatId) {
        await blogService.updateCategory({ ...catForm, id: editingCatId });
        setStatusMsg({ type: 'success', msg: 'Category updated successfully!' });
      } else {
        await blogService.createCategory(catForm);
        setStatusMsg({ type: 'success', msg: 'Category created successfully!' });
      }
      setCatForm({ name: '', slug: '', description: '', seo_title: '', meta_description: '' });
      setEditingCatId(null);
      loadData();
    } catch (err: any) {
      setStatusMsg({ type: 'error', msg: 'Failed: ' + err.message });
    }
  };

  const handleEditCategory = (cat: BlogCategory) => {
    setEditingCatId(cat.id);
    setCatForm({ ...cat });
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (window.confirm(`Delete category "${name}"? Posts in this category will become Uncategorized.`)) {
      try {
        await blogService.deleteCategory(id);
        loadData();
      } catch (err: any) {
        alert('Failed: ' + err.message);
      }
    }
  };

  // Tag Actions
  const handleSaveTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagForm.name?.trim()) return;

    try {
      if (editingTagId) {
        await blogService.updateTag({ ...tagForm, id: editingTagId });
        setStatusMsg({ type: 'success', msg: 'Tag updated successfully!' });
      } else {
        await blogService.createTag(tagForm);
        setStatusMsg({ type: 'success', msg: 'Tag created successfully!' });
      }
      setTagForm({ name: '', slug: '', seo_title: '', meta_description: '' });
      setEditingTagId(null);
      loadData();
    } catch (err: any) {
      setStatusMsg({ type: 'error', msg: 'Failed: ' + err.message });
    }
  };

  const handleEditTag = (t: BlogTag) => {
    setEditingTagId(t.id);
    setTagForm({ ...t });
  };

  const handleDeleteTag = async (id: number, name: string) => {
    if (window.confirm(`Delete tag "#${name}"?`)) {
      try {
        await blogService.deleteTag(id);
        loadData();
      } catch (err: any) {
        alert('Failed: ' + err.message);
      }
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
        <button onClick={onBack} className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-all">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Categories & Tags Management</h1>
          <p className="text-slate-500 text-xs mt-0.5">Organize blog articles and configure category/tag SEO metadata</p>
        </div>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-lg flex items-center gap-3 text-sm ${
          statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{statusMsg.msg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'categories' ? 'border-bmk-blue text-bmk-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FolderPlus size={16} /> Categories ({categories.length})
        </button>
        <button
          onClick={() => setActiveTab('tags')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'tags' ? 'border-bmk-blue text-bmk-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TagIcon size={16} /> Tags ({tags.length})
        </button>
      </div>

      {/* TAB 1: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create/Edit Form */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
              {editingCatId ? 'Edit Category' : 'Add New Category'}
            </h3>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name *</label>
                <input
                  type="text"
                  value={catForm.name || ''}
                  onChange={e => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g. Temperature Measurement"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Slug (Optional)</label>
                <input
                  type="text"
                  value={catForm.slug || ''}
                  onChange={e => setCatForm({ ...catForm, slug: e.target.value })}
                  placeholder="temperature-measurement"
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={catForm.description || ''}
                  onChange={e => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="Category description..."
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SEO Title</label>
                <input
                  type="text"
                  value={catForm.seo_title || ''}
                  onChange={e => setCatForm({ ...catForm, seo_title: e.target.value })}
                  placeholder="Category Page Meta Title"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={catForm.meta_description || ''}
                  onChange={e => setCatForm({ ...catForm, meta_description: e.target.value })}
                  placeholder="Category Page Meta Description"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
                >
                  {editingCatId ? 'Update Category' : 'Save Category'}
                </button>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setCatForm({ name: '', slug: '', description: '', seo_title: '', meta_description: '' });
                    }}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Categories List */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Slug</th>
                  <th className="px-6 py-4 text-center">Published Posts</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-slate-400">No categories created yet</td>
                  </tr>
                ) : (
                  categories.map(cat => (
                    <tr key={cat.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {cat.name}
                        {cat.description && <p className="text-xs text-slate-400 font-normal line-clamp-1">{cat.description}</p>}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        /category/{cat.slug}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                          {cat.post_count || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleEditCategory(cat)}
                            className="p-1.5 text-slate-500 hover:text-bmk-blue hover:bg-blue-50 rounded-md"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id, cat.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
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
      )}

      {/* TAB 2: TAGS */}
      {activeTab === 'tags' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create/Edit Form */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
              {editingTagId ? 'Edit Tag' : 'Add New Tag'}
            </h3>
            <form onSubmit={handleSaveTag} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name *</label>
                <input
                  type="text"
                  value={tagForm.name || ''}
                  onChange={e => setTagForm({ ...tagForm, name: e.target.value })}
                  placeholder="e.g. Diaphragm Seals"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Slug (Optional)</label>
                <input
                  type="text"
                  value={tagForm.slug || ''}
                  onChange={e => setTagForm({ ...tagForm, slug: e.target.value })}
                  placeholder="diaphragm-seals"
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SEO Title</label>
                <input
                  type="text"
                  value={tagForm.seo_title || ''}
                  onChange={e => setTagForm({ ...tagForm, seo_title: e.target.value })}
                  placeholder="Tag Page Meta Title"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={tagForm.meta_description || ''}
                  onChange={e => setTagForm({ ...tagForm, meta_description: e.target.value })}
                  placeholder="Tag Page Meta Description"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
                >
                  {editingTagId ? 'Update Tag' : 'Save Tag'}
                </button>
                {editingTagId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTagId(null);
                      setTagForm({ name: '', slug: '', seo_title: '', meta_description: '' });
                    }}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Tags List */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Tag</th>
                  <th className="px-6 py-4">Slug</th>
                  <th className="px-6 py-4 text-center">Published Posts</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tags.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-slate-400">No tags created yet</td>
                  </tr>
                ) : (
                  tags.map(tag => (
                    <tr key={tag.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        #{tag.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        /tag/{tag.slug}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                          {tag.post_count || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleEditTag(tag)}
                            className="p-1.5 text-slate-500 hover:text-bmk-blue hover:bg-blue-50 rounded-md"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteTag(tag.id, tag.name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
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
      )}
    </div>
  );
};

export default AdminBlogTaxonomy;
