import React, { useState, useEffect } from 'react';
import {
  Save, ArrowLeft, Upload, Image as ImageIcon, Globe, Share2, Eye,
  Heading, Bold, Italic, List, ListOrdered, Quote, Link2, Table,
  CheckCircle, AlertCircle, Youtube, Code, Sparkles, RefreshCw
} from 'lucide-react';
import { blogService, BlogPost, BlogCategory, BlogTag } from '../../services/blogService';

interface Props {
  post: BlogPost | null;
  onDone: () => void;
}

const AdminBlogForm: React.FC<Props> = ({ post: initialPost, onDone }) => {
  const isEditing = !!initialPost?.id;
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'social'>('content');
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [allTags, setAllTags] = useState<BlogTag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<BlogPost>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    featured_image_alt: '',
    author_name: 'BMK Technical Team',
    category_id: null,
    status: 'draft',
    published_at: new Date().toISOString().slice(0, 16),
    reading_time: 3,
    is_featured: 0,
    is_pinned: 0,
    meta_title: '',
    meta_description: '',
    focus_keyword: '',
    secondary_keywords: '',
    canonical_url: '',
    robots_index: 1,
    robots_follow: 1,
    og_title: '',
    og_description: '',
    og_image: '',
    twitter_title: '',
    twitter_description: '',
    twitter_image: '',
  });

  useEffect(() => {
    // Load taxonomy
    const loadTaxonomy = async () => {
      try {
        const [cats, tags] = await Promise.all([
          blogService.getCategories(),
          blogService.getTags(),
        ]);
        setCategories(cats);
        setAllTags(tags);
      } catch (err) {
        console.error('Failed to load categories/tags:', err);
      }
    };
    loadTaxonomy();

    if (initialPost) {
      setFormData({
        ...initialPost,
        published_at: initialPost.published_at ? initialPost.published_at.slice(0, 16) : new Date().toISOString().slice(0, 16),
      });
      if (initialPost.tags) {
        setSelectedTagIds(initialPost.tags.map(t => t.id));
      }
    }
  }, [initialPost]);

  // Auto-generate slug when title changes (if not already editing an existing slug)
  const handleTitleChange = (newTitle: string) => {
    setFormData(prev => {
      const updates: Partial<BlogPost> = { title: newTitle };
      if (!isEditing || !prev.slug) {
        updates.slug = newTitle
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/--+/g, '-')
          .trim();
      }
      if (!prev.meta_title) updates.meta_title = `${newTitle} | BMK Industries`;
      if (!prev.og_title) updates.og_title = newTitle;
      if (!prev.twitter_title) updates.twitter_title = newTitle;
      return { ...prev, ...updates };
    });
  };

  // Upload featured image
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload_image.php', {
        method: 'POST',
        headers: { 'X-Admin-Token': sessionStorage.getItem('bmk_admin_token') || '' },
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormData(prev => ({
          ...prev,
          featured_image: data.url,
          og_image: prev.og_image || data.url,
          twitter_image: prev.twitter_image || data.url,
        }));
        setStatusMsg({ type: 'success', msg: 'Image uploaded successfully' });
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', msg: 'Upload error: ' + err.message });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Toolbar action helpers for Content Editor
  const insertFormatting = (prefix: string, suffix: string = '') => {
    const textarea = document.getElementById('blog-content-area') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end) || 'text';
    const replacement = `${prefix}${selected}${suffix}`;

    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setFormData(prev => ({ ...prev, content: newContent }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 50);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      setStatusMsg({ type: 'error', msg: 'Article title is required' });
      return;
    }
    if (!formData.content?.trim()) {
      setStatusMsg({ type: 'error', msg: 'Article content cannot be empty' });
      return;
    }

    try {
      const payload = {
        ...formData,
        tag_ids: selectedTagIds,
      };

      if (isEditing && initialPost?.id) {
        await blogService.updatePost(payload as any);
        setStatusMsg({ type: 'success', msg: 'Article updated successfully!' });
      } else {
        await blogService.createPost(payload as any);
        setStatusMsg({ type: 'success', msg: 'Article created successfully!' });
      }

      setTimeout(() => {
        onDone();
      }, 1000);
    } catch (err: any) {
      setStatusMsg({ type: 'error', msg: 'Failed to save article: ' + err.message });
    }
  };

  const toggleTag = (tagId: number) => {
    setSelectedTagIds(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onDone}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-all"
            title="Back to articles"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {isEditing ? `Editing: ${initialPost?.slug}` : 'Draft a new technical article or product guide'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition-all"
          >
            <Eye size={16} /> {showPreview ? 'Hide Preview' : 'Live Preview'}
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-bmk-blue text-white rounded-lg text-sm font-semibold hover:opacity-90 shadow-md transition-all"
          >
            <Save size={16} /> {isEditing ? 'Save Changes' : 'Publish Article'}
          </button>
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
          type="button"
          onClick={() => setActiveTab('content')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'content' ? 'border-bmk-blue text-bmk-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles size={16} /> Article Content
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('seo')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'seo' ? 'border-bmk-blue text-bmk-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe size={16} /> Advanced SEO
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('social')}
          className={`px-5 py-2.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'social' ? 'border-bmk-blue text-bmk-blue' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Share2 size={16} /> Social Media & OG
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* TAB 1: ARTICLE CONTENT */}
        {activeTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Main Editor */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title & Slug */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Article Title *</label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={e => handleTitleChange(e.target.value)}
                    placeholder="e.g. Complete Guide to Industrial Pressure Transmitters"
                    className="w-full text-lg font-bold px-4 py-2.5 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">URL Slug *</label>
                  <div className="flex items-center">
                    <span className="bg-slate-100 border border-r-0 border-slate-300 px-3 py-2 text-xs text-slate-500 rounded-l-lg select-none">
                      /blog/
                    </span>
                    <input
                      type="text"
                      value={formData.slug || ''}
                      onChange={e => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="complete-guide-to-industrial-pressure-transmitters"
                      className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-r-lg focus:border-bmk-blue focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Excerpt / Summary</label>
                  <textarea
                    rows={3}
                    value={formData.excerpt || ''}
                    onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                    placeholder="A brief 1-2 sentence technical summary of the article..."
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Rich Content Editor */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 p-2.5 flex flex-wrap gap-1.5 items-center">
                  <button type="button" onClick={() => insertFormatting('<h2>', '</h2>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 text-xs font-bold" title="Heading 2">H2</button>
                  <button type="button" onClick={() => insertFormatting('<h3>', '</h3>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 text-xs font-bold" title="Heading 3">H3</button>
                  <button type="button" onClick={() => insertFormatting('<h4>', '</h4>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 text-xs font-bold" title="Heading 4">H4</button>
                  <span className="w-px h-5 bg-slate-300 mx-1" />
                  <button type="button" onClick={() => insertFormatting('<strong>', '</strong>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Bold"><Bold size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<em>', '</em>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Italic"><Italic size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<blockquote>', '</blockquote>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Quote"><Quote size={15} /></button>
                  <span className="w-px h-5 bg-slate-300 mx-1" />
                  <button type="button" onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n</ul>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Bullet List"><List size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<ol>\n  <li>', '</li>\n</ol>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Numbered List"><ListOrdered size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<a href="https://example.com" target="_blank" rel="noopener">', '</a>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Insert Link"><Link2 size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<img src="https://example.com/image.jpg" alt="Description" class="rounded-lg shadow my-4" />', '')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Insert Image Tag"><ImageIcon size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<div class="table-responsive">\n<table class="w-full border">\n  <thead><tr><th class="border p-2">Parameter</th><th class="border p-2">Specification</th></tr></thead>\n  <tbody><tr><td class="border p-2">Range</td><td class="border p-2">0-100 Bar</td></tr></tbody>\n</table>\n</div>', '')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Insert Table"><Table size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<div class="aspect-video my-4"><iframe class="w-full h-full" src="https://www.youtube.com/embed/VIDEO_ID" allowfullscreen></iframe></div>', '')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Embed Video"><Youtube size={15} /></button>
                  <button type="button" onClick={() => insertFormatting('<code>', '</code>')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700" title="Code"><Code size={15} /></button>
                </div>

                <div className="p-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Content (HTML & Rich Text) *</label>
                  <textarea
                    id="blog-content-area"
                    rows={16}
                    value={formData.content || ''}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Write article content with HTML markup (e.g. <p>, <h2>, <ul>)..."
                    className="w-full text-sm font-mono p-4 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none leading-relaxed"
                    required
                  />
                </div>
              </div>

              {/* Live Preview Box */}
              {showPreview && (
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-md">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Live Reader Preview</div>
                  <h1 className="text-3xl font-display font-bold text-slate-900 mb-4">{formData.title || 'Untitled Post'}</h1>
                  <div className="text-xs text-slate-500 mb-6 flex gap-4">
                    <span>By {formData.author_name}</span>
                    <span>• {formData.reading_time || 3} min read</span>
                  </div>
                  {formData.featured_image && (
                    <img src={formData.featured_image} alt={formData.featured_image_alt || ''} className="w-full h-72 object-cover rounded-xl mb-6 shadow" />
                  )}
                  <div
                    className="prose max-w-none text-slate-700"
                    dangerouslySetInnerHTML={{ __html: formData.content || '<p className="text-slate-400 italic">No content yet.</p>' }}
                  />
                </div>
              )}
            </div>

            {/* Right Col: Publication & Metadata */}
            <div className="space-y-6">
              {/* Publishing Panel */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Publishing Status</h3>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                  <select
                    value={formData.status || 'draft'}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none bg-white font-medium"
                  >
                    <option value="draft">Draft (Private)</option>
                    <option value="published">Published (Live)</option>
                    <option value="scheduled">Scheduled (Future)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Publication Date</label>
                  <input
                    type="datetime-local"
                    value={formData.published_at || ''}
                    onChange={e => setFormData({ ...formData, published_at: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Author</label>
                  <input
                    type="text"
                    value={formData.author_name || ''}
                    onChange={e => setFormData({ ...formData, author_name: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.is_featured)}
                      onChange={e => setFormData({ ...formData, is_featured: e.target.checked ? 1 : 0 })}
                      className="rounded text-bmk-blue focus:ring-bmk-blue"
                    />
                    Mark as Featured Article
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.is_pinned)}
                      onChange={e => setFormData({ ...formData, is_pinned: e.target.checked ? 1 : 0 })}
                      className="rounded text-bmk-blue focus:ring-bmk-blue"
                    />
                    Pin to Top of Listing
                  </label>
                </div>
              </div>

              {/* Featured Image */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Featured Image</h3>

                {formData.featured_image ? (
                  <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src={formData.featured_image} alt="" className="w-full h-40 object-cover" />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, featured_image: '' })}
                      className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded shadow hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center bg-slate-50">
                    <ImageIcon size={32} className="mx-auto text-slate-400 mb-2" />
                    <p className="text-xs text-slate-500 mb-3">Upload high resolution hero image</p>
                    <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-50 shadow-sm">
                      <Upload size={14} /> {isUploading ? 'Uploading...' : 'Choose File'}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={isUploading} />
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Image URL (or paste external)</label>
                  <input
                    type="text"
                    value={formData.featured_image || ''}
                    onChange={e => setFormData({ ...formData, featured_image: e.target.value })}
                    placeholder="https://... or images/..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Image Alt Text (SEO)</label>
                  <input
                    type="text"
                    value={formData.featured_image_alt || ''}
                    onChange={e => setFormData({ ...formData, featured_image_alt: e.target.value })}
                    placeholder="Describe image for search engines & accessibility"
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:border-bmk-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Taxonomy: Category & Tags */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Category & Tags</h3>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select
                    value={formData.category_id || ''}
                    onChange={e => setFormData({ ...formData, category_id: e.target.value ? Number(e.target.value) : null })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-bmk-blue focus:outline-none bg-white"
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tags</label>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1 border border-slate-200 rounded-lg bg-slate-50">
                    {allTags.map(tag => {
                      const isSelected = selectedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTag(tag.id)}
                          className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all ${
                            isSelected
                              ? 'bg-bmk-blue text-white shadow-sm'
                              : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '} {tag.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADVANCED SEO */}
        {activeTab === 'seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">Search Engine Optimization</h3>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Meta Title</label>
                    <span className={`text-[10px] font-mono ${(formData.meta_title?.length || 0) > 60 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                      {formData.meta_title?.length || 0}/60 chars (Recommended: 50-60)
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.meta_title || ''}
                    onChange={e => setFormData({ ...formData, meta_title: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Meta Description</label>
                    <span className={`text-[10px] font-mono ${(formData.meta_description?.length || 0) > 160 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                      {formData.meta_description?.length || 0}/160 chars (Recommended: 140-160)
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.meta_description || ''}
                    onChange={e => setFormData({ ...formData, meta_description: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Focus Keyword</label>
                    <input
                      type="text"
                      value={formData.focus_keyword || ''}
                      onChange={e => setFormData({ ...formData, focus_keyword: e.target.value })}
                      placeholder="e.g. pressure gauge"
                      className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Secondary Keywords</label>
                    <input
                      type="text"
                      value={formData.secondary_keywords || ''}
                      onChange={e => setFormData({ ...formData, secondary_keywords: e.target.value })}
                      placeholder="e.g. diaphragm seal, refinery gauge"
                      className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Canonical URL (Optional)</label>
                  <input
                    type="url"
                    value={formData.canonical_url || ''}
                    onChange={e => setFormData({ ...formData, canonical_url: e.target.value })}
                    placeholder="https://bmkindustries.in/blog/your-slug"
                    className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Leave blank to use default self-referencing canonical URL.</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.robots_index)}
                      onChange={e => setFormData({ ...formData, robots_index: e.target.checked ? 1 : 0 })}
                      className="rounded text-bmk-blue"
                    />
                    Index (Allow search engines to index)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.robots_follow)}
                      onChange={e => setFormData({ ...formData, robots_follow: e.target.checked ? 1 : 0 })}
                      className="rounded text-bmk-blue"
                    />
                    Follow (Allow search engines to follow links)
                  </label>
                </div>
              </div>
            </div>

            {/* Google SERP Preview Card */}
            <div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3 sticky top-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe size={14} className="text-bmk-blue" /> Google Search Preview
                </div>
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-1">
                  <div className="text-xs text-slate-500 truncate flex items-center gap-1">
                    <span>https://bmkindustries.in</span> › <span>blog</span> › <span className="font-mono">{formData.slug || 'url-slug'}</span>
                  </div>
                  <div className="text-blue-800 font-medium text-base hover:underline cursor-pointer line-clamp-1">
                    {formData.meta_title || formData.title || 'Article Title - BMK Industries'}
                  </div>
                  <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {formData.meta_description || formData.excerpt || 'Article summary will be displayed here in search engine snippets.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SOCIAL MEDIA & OPEN GRAPH */}
        {activeTab === 'social' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">Open Graph (Facebook & LinkedIn)</h3>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">OG Title</label>
                  <input
                    type="text"
                    value={formData.og_title || ''}
                    onChange={e => setFormData({ ...formData, og_title: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">OG Description</label>
                  <textarea
                    rows={2}
                    value={formData.og_description || ''}
                    onChange={e => setFormData({ ...formData, og_description: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">OG Image URL</label>
                  <input
                    type="text"
                    value={formData.og_image || ''}
                    onChange={e => setFormData({ ...formData, og_image: e.target.value })}
                    className="w-full text-xs font-mono px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">Twitter / X Card</h3>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Twitter Card Title</label>
                  <input
                    type="text"
                    value={formData.twitter_title || ''}
                    onChange={e => setFormData({ ...formData, twitter_title: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Twitter Description</label>
                  <textarea
                    rows={2}
                    value={formData.twitter_description || ''}
                    onChange={e => setFormData({ ...formData, twitter_description: e.target.value })}
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:border-bmk-blue focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Social Share Preview Card */}
            <div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3 sticky top-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Share2 size={14} className="text-bmk-blue" /> Social Card Preview
                </div>
                <div className="border border-slate-300 rounded-xl overflow-hidden shadow-sm bg-white">
                  {formData.og_image || formData.featured_image ? (
                    <img src={formData.og_image || formData.featured_image} alt="" className="w-full h-44 object-cover" />
                  ) : (
                    <div className="w-full h-44 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                      1200 x 630 Social Image
                    </div>
                  )}
                  <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-1">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">bmkindustries.in</div>
                    <div className="font-bold text-slate-800 text-sm line-clamp-1">{formData.og_title || formData.title || 'Article Title'}</div>
                    <div className="text-xs text-slate-500 line-clamp-2">{formData.og_description || formData.excerpt || 'Article summary'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default AdminBlogForm;
