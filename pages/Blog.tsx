import React, { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Clock, Calendar, User, ChevronRight, Tags, ArrowRight, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { blogService, BlogPost, BlogCategory, BlogTag } from '../services/blogService';
import AnimatedSection from '../components/AnimatedSection';

const Blog: React.FC = () => {
  const { categorySlug, tagSlug } = useParams<{ categorySlug?: string; tagSlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  const currentPage = Number(searchParams.get('page') || 1);
  const searchQuery = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(searchQuery);

  useEffect(() => {
    // Load categories and tags
    Promise.all([
      blogService.getCategories(),
      blogService.getTags(),
    ]).then(([cats, tgs]) => {
      setCategories(cats || []);
      setTags(tgs || []);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      try {
        const res = await blogService.getPosts({
          page: currentPage,
          limit: 9,
          status: 'published',
          category: categorySlug || '',
          tag: tagSlug || '',
          search: searchQuery,
        });
        setPosts(res.posts || []);
        setTotalPages(res.totalPages || 1);
        setTotalPosts(res.total || 0);
      } catch (err) {
        console.error('Failed to load posts:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchArticles();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [categorySlug, tagSlug, currentPage, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      params.set('q', searchInput.trim());
    } else {
      params.delete('q');
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
  };

  const activeCategory = categories.find(c => c.slug === categorySlug);
  const activeTag = tags.find(t => t.slug === tagSlug);

  // Split featured post for hero highlight if on page 1 and no filters
  const featuredPost = (!categorySlug && !tagSlug && !searchQuery && currentPage === 1)
    ? posts.find(p => Boolean(p.is_featured) || Boolean(p.is_pinned)) || posts[0]
    : null;

  const standardPosts = featuredPost
    ? posts.filter(p => p.id !== featuredPost.id)
    : posts;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Header */}
      <section className="bg-bmk-dark text-white pt-24 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-bmk-dark via-bmk-primary to-slate-900 opacity-90" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white rounded-full text-xs font-semibold uppercase tracking-wider mb-4 border border-white/10">
            <BookOpen size={14} className="text-bmk-orange" /> Technical Knowledge & Industry Insights
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-white mb-4">
            {activeCategory ? activeCategory.name : activeTag ? `#${activeTag.name}` : 'BMK Engineering Blog'}
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg mb-8 leading-relaxed">
            {activeCategory?.description
              ? activeCategory.description
              : 'Expert analysis, instrument selection guides, calibration methodologies, and technical deep-dives for process engineering.'}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto relative flex items-center shadow-lg">
            <Search size={18} className="absolute left-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search articles by keyword, application, or standard..."
              className="w-full pl-11 pr-28 py-3.5 bg-white text-slate-800 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-bmk-orange shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-6 py-2 bg-bmk-primary hover:bg-bmk-primary-dark text-white rounded-full text-xs font-bold transition-all shadow-md"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Categories Filter Ribbon */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar text-sm">
            <Link
              to="/blog"
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                !categorySlug && !tagSlug
                  ? 'bg-bmk-primary text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Articles ({totalPosts})
            </Link>
            {categories.map(cat => {
              const isActive = categorySlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  to={`/blog/category/${cat.slug}`}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-bmk-primary text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Active Filters Display */}
        {(categorySlug || tagSlug || searchQuery) && (
          <div className="flex items-center gap-3 mb-8 bg-blue-50/80 border border-blue-200 p-3.5 rounded-xl text-xs text-slate-700">
            <span className="font-bold text-bmk-primary">Active Filter:</span>
            {categorySlug && <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-semibold">Category: {activeCategory?.name || categorySlug}</span>}
            {tagSlug && <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-semibold">Tag: #{activeTag?.name || tagSlug}</span>}
            {searchQuery && <span className="bg-white px-2.5 py-1 rounded-md border border-slate-200 font-semibold">Search: "{searchQuery}"</span>}
            <Link to="/blog" className="ml-auto text-bmk-primary font-bold hover:underline">
              Clear All Filters
            </Link>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 text-slate-400">
            <div className="animate-spin w-8 h-8 border-4 border-bmk-primary border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm font-medium">Loading articles...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 p-8 max-w-xl mx-auto shadow-sm">
            <AlertCircle size={44} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">No articles found</h3>
            <p className="text-sm text-slate-500 mb-6">We couldn't find any articles matching your search or category filter.</p>
            <Link to="/blog" className="inline-flex items-center gap-2 px-5 py-2.5 bg-bmk-primary text-white rounded-lg text-xs font-bold hover:opacity-90 transition-all">
              View All Articles
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Post Card */}
            {featuredPost && (
              <AnimatedSection>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl transition-all overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
                  <div className="lg:col-span-7 relative h-72 lg:h-full bg-slate-100 overflow-hidden">
                    <img
                      src={featuredPost.featured_image || 'https://picsum.photos/800/500?random=1'}
                      alt={featuredPost.featured_image_alt || featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4 bg-bmk-orange text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                      Featured Technical Insight
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mb-3 font-medium">
                        {featuredPost.category_name && (
                          <span className="text-bmk-primary font-bold">{featuredPost.category_name}</span>
                        )}
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock size={13} /> {featuredPost.reading_time || 3} min read</span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 group-hover:text-bmk-primary transition-colors leading-snug mb-3">
                        <Link to={`/blog/${featuredPost.slug}`}>
                          {featuredPost.title}
                        </Link>
                      </h2>

                      <p className="text-slate-600 text-sm leading-relaxed mb-6 line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-bmk-primary text-white flex items-center justify-center text-xs font-bold">
                            {featuredPost.author_name ? featuredPost.author_name[0] : 'B'}
                          </div>
                          <span className="text-xs font-semibold text-slate-700">{featuredPost.author_name}</span>
                        </div>

                        <Link
                          to={`/blog/${featuredPost.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-bmk-primary hover:text-bmk-primary-dark group-hover:translate-x-1 transition-all"
                        >
                          Read Article <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            )}

            {/* Standard Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {standardPosts.map(post => (
                <article
                  key={post.id}
                  className="bg-white rounded-xl border border-slate-200 hover:shadow-lg transition-all flex flex-col overflow-hidden group"
                >
                  {/* Image */}
                  <Link to={`/blog/${post.slug}`} className="block relative h-52 bg-slate-100 overflow-hidden">
                    <img
                      src={post.featured_image || 'https://picsum.photos/600/400?grayscale&sig=' + post.id}
                      alt={post.featured_image_alt || post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {post.category_name && (
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-bmk-primary text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                        {post.category_name}
                      </span>
                    )}
                  </Link>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-2.5">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} /> {post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Recent'}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {post.reading_time || 3} min
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 group-hover:text-bmk-primary transition-colors text-lg leading-snug mb-2 line-clamp-2">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>

                      <p className="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <User size={13} className="text-slate-400" />
                        <span className="truncate max-w-[120px]">{post.author_name}</span>
                      </div>

                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-bmk-primary group-hover:translate-x-1 transition-all"
                      >
                        Read More <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-8">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-10 h-10 rounded-lg text-xs font-bold transition-all ${
                      currentPage === p
                        ? 'bg-bmk-primary text-white shadow-md'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
