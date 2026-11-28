import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar, Clock, Eye, User, Share2, Linkedin, Twitter, MessageCircle,
  Copy, ArrowLeft, ArrowRight, BookOpen, AlertCircle, Check, ChevronRight, Tag
} from 'lucide-react';
import { blogService, BlogPost, BlogCategory } from '../services/blogService';
import Button from '../components/Button';

const BlogDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;

    setIsLoading(true);
    setNotFound(false);

    // Fetch post and categories
    Promise.all([
      blogService.getPostBySlug(slug),
      blogService.getCategories(),
    ]).then(([postRes, catRes]) => {
      // Check if redirect was requested (slug change on published post)
      if ('redirect' in postRes && postRes.redirect && postRes.new_slug) {
        navigate(`/blog/${postRes.new_slug}`, { replace: true });
        return;
      }

      setPost(postRes as BlogPost);
      setCategories(catRes || []);

      // Dynamic SEO Meta injection
      const p = postRes as BlogPost;
      if (p) {
        document.title = p.meta_title || `${p.title} | BMK Industries`;

        // Helper to set or create meta tag
        const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
          let el = document.querySelector(`meta[${attr}="${key}"]`);
          if (!el) {
            el = document.createElement('meta');
            el.setAttribute(attr, key);
            document.head.appendChild(el);
          }
          el.setAttribute('content', content);
        };

        // Meta description & Keywords
        setMeta('name', 'description', p.meta_description || p.excerpt || '');
        if (p.focus_keyword || p.secondary_keywords) {
          const kw = [p.focus_keyword, p.secondary_keywords].filter(Boolean).join(', ');
          setMeta('name', 'keywords', kw);
        }

        // Meta robots (index/noindex, follow/nofollow)
        const robotsIndex = p.robots_index === 0 ? 'noindex' : 'index';
        const robotsFollow = p.robots_follow === 0 ? 'nofollow' : 'follow';
        setMeta('name', 'robots', `${robotsIndex}, ${robotsFollow}`);

        // Canonical tag
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
          canonical = document.createElement('link');
          canonical.setAttribute('rel', 'canonical');
          document.head.appendChild(canonical);
        }
        canonical.setAttribute('content', p.canonical_url || window.location.href);

        // Open Graph
        setMeta('property', 'og:type', 'article');
        setMeta('property', 'og:url', window.location.href);
        setMeta('property', 'og:title', p.og_title || p.meta_title || p.title);
        setMeta('property', 'og:description', p.og_description || p.meta_description || p.excerpt || '');
        if (p.og_image || p.featured_image) {
          setMeta('property', 'og:image', p.og_image || p.featured_image || '');
        }

        // Twitter Card
        setMeta('name', 'twitter:card', 'summary_large_image');
        setMeta('name', 'twitter:title', p.twitter_title || p.meta_title || p.title);
        setMeta('name', 'twitter:description', p.twitter_description || p.meta_description || p.excerpt || '');
        if (p.twitter_image || p.featured_image) {
          setMeta('name', 'twitter:image', p.twitter_image || p.featured_image || '');
        }

        // JSON-LD Article Structured Data
        let jsonLdScript = document.getElementById('blog-jsonld-schema') as HTMLScriptElement;
        if (!jsonLdScript) {
          jsonLdScript = document.createElement('script');
          jsonLdScript.id = 'blog-jsonld-schema';
          jsonLdScript.type = 'application/ld+json';
          document.head.appendChild(jsonLdScript);
        }

        const schemaData = [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            'headline': p.title,
            'description': p.excerpt,
            'image': p.featured_image || 'https://bmkindustries.in/images/bmk.webp',
            'author': {
              '@type': 'Organization',
              'name': p.author_name || 'BMK Technical Team',
              'url': 'https://bmkindustries.in'
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'BMK Industries',
              'logo': {
                '@type': 'ImageObject',
                'url': 'https://bmkindustries.in/images/bmk.webp'
              }
            },
            'datePublished': p.published_at || p.created_at,
            'dateModified': p.updated_at || p.created_at,
            'mainEntityOfPage': {
              '@type': 'WebPage',
              '@id': window.location.href
            }
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': 'https://bmkindustries.in/'
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Blog',
                'item': 'https://bmkindustries.in/blog'
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': p.title,
                'item': window.location.href
              }
            ]
          }
        ];
        jsonLdScript.text = JSON.stringify(schemaData);
      }
    }).catch(err => {
      console.error('Failed to load article:', err);
      setNotFound(true);
    }).finally(() => {
      setIsLoading(false);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      // Clean up injected structured data
      const oldScript = document.getElementById('blog-jsonld-schema');
      if (oldScript) oldScript.remove();
    };
  }, [slug, navigate]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(post?.title || 'BMK Industries Article');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-bmk-primary border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">Loading technical article...</p>
        </div>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 text-center shadow-sm">
          <AlertCircle size={48} className="mx-auto text-amber-500 mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Article Not Found</h1>
          <p className="text-sm text-slate-500 mb-6">
            The article you are looking for does not exist, has been removed, or is currently unpublished.
          </p>
          <Link to="/blog" className="inline-flex items-center gap-2 px-5 py-2.5 bg-bmk-primary text-white rounded-lg text-xs font-bold hover:opacity-90 transition-all">
            <ArrowLeft size={16} /> Return to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-8 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-bmk-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link to="/blog" className="hover:text-bmk-primary transition-colors">Blog</Link>
          {post.category_name && (
            <>
              <ChevronRight size={12} />
              <Link to={`/blog/category/${post.category_slug}`} className="hover:text-bmk-primary transition-colors">
                {post.category_name}
              </Link>
            </>
          )}
          <ChevronRight size={12} />
          <span className="text-slate-600 font-semibold truncate max-w-xs">{post.title}</span>
        </nav>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Article (8 Cols) */}
          <main className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-xs">
            {/* Meta Top Info */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mb-4">
              {post.category_name && (
                <Link
                  to={`/blog/category/${post.category_slug}`}
                  className="bg-blue-50 text-bmk-primary font-bold px-3 py-1 rounded-full uppercase tracking-wider text-[11px] border border-blue-100 hover:bg-blue-100 transition-colors"
                >
                  {post.category_name}
                </Link>
              )}
              <span className="flex items-center gap-1.5"><Calendar size={13} /> {post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Recent'}</span>
              <span className="flex items-center gap-1.5"><Clock size={13} /> {post.reading_time || 3} min read</span>
              <span className="flex items-center gap-1.5"><Eye size={13} /> {post.view_count || 0} views</span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 leading-tight mb-6">
              {post.title}
            </h1>

            {/* Author Byline */}
            <div className="flex items-center justify-between border-y border-slate-100 py-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-bmk-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">
                  {post.author_name ? post.author_name[0] : 'B'}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">{post.author_name || 'BMK Technical Team'}</div>
                  <div className="text-[11px] text-slate-400">BMK Industries Process Engineering</div>
                </div>
              </div>

              {/* Social Share Icons */}
              <div className="flex items-center gap-1.5">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Share on LinkedIn"
                >
                  <Linkedin size={16} />
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-slate-500 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                  title="Share on Twitter / X"
                >
                  <Twitter size={16} />
                </a>
                <a
                  href={`https://api.whatsapp.com/send?text=${shareTitle}%20${shareUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="Share on WhatsApp"
                >
                  <MessageCircle size={16} />
                </a>
                <button
                  onClick={handleCopyLink}
                  className="p-2 text-slate-500 hover:text-bmk-primary hover:bg-slate-100 rounded-lg transition-colors relative"
                  title="Copy Link"
                >
                  {isCopied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Featured Image */}
            {post.featured_image && (
              <div className="mb-8 rounded-xl overflow-hidden shadow-sm bg-slate-100 border border-slate-200">
                <img
                  src={post.featured_image}
                  alt={post.featured_image_alt || post.title}
                  className="w-full h-auto max-h-[460px] object-cover"
                />
                {post.featured_image_alt && (
                  <p className="text-[11px] text-slate-400 text-center py-2 bg-slate-50 italic">
                    {post.featured_image_alt}
                  </p>
                )}
              </div>
            )}

            {/* Article Content */}
            <div
              className="prose max-w-none text-slate-700 leading-relaxed space-y-4 font-sans text-sm sm:text-base
                prose-headings:font-display prose-headings:font-bold prose-headings:text-slate-900
                prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4 prose-h2:border-b prose-h2:border-slate-100 prose-h2:pb-2
                prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
                prose-p:leading-relaxed prose-p:mb-4
                prose-ul:list-disc prose-ul:pl-6 prose-ul:space-y-2
                prose-ol:list-decimal prose-ol:pl-6 prose-ol:space-y-2
                prose-blockquote:border-l-4 prose-blockquote:border-bmk-primary prose-blockquote:bg-slate-50 prose-blockquote:p-4 prose-blockquote:italic
                prose-table:w-full prose-th:bg-slate-100 prose-th:p-2.5 prose-th:border prose-td:p-2.5 prose-td:border
                prose-img:rounded-xl prose-img:shadow-sm"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Tags Section */}
            {post.tags && post.tags.length > 0 && (
              <div className="border-t border-slate-200 mt-10 pt-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Tag size={13} className="text-bmk-primary" /> Related Tags
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(t => (
                    <Link
                      key={t.id}
                      to={`/blog/tag/${t.slug}`}
                      className="bg-slate-100 hover:bg-bmk-primary hover:text-white text-slate-700 text-xs px-3 py-1.5 rounded-lg transition-colors font-medium"
                    >
                      #{t.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Author Bio Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mt-10 flex flex-col sm:flex-row gap-4 items-center sm:items-start text-center sm:text-left">
              <div className="w-14 h-14 rounded-full bg-bmk-primary text-white flex items-center justify-center font-bold text-xl flex-shrink-0 shadow">
                {post.author_name ? post.author_name[0] : 'B'}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Authored by {post.author_name || 'BMK Technical Team'}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  BMK Industries is an ISO 9001:2015 certified manufacturer of precision process instrumentation, pressure gauges, temperature transmitters, and industrial valves trusted worldwide.
                </p>
                <div className="mt-3">
                  <Link to="/contact" className="text-xs font-bold text-bmk-primary hover:underline">
                    Consult our engineering team →
                  </Link>
                </div>
              </div>
            </div>

            {/* Related Articles */}
            {post.related_posts && post.related_posts.length > 0 && (
              <div className="mt-14 border-t border-slate-200 pt-10">
                <h3 className="text-xl font-display font-bold text-slate-900 mb-6">Related Technical Articles</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {post.related_posts.map((rel: any) => (
                    <Link
                      key={rel.id}
                      to={`/blog/${rel.slug}`}
                      className="group block bg-slate-50 hover:bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-all"
                    >
                      <div className="h-32 bg-slate-200 overflow-hidden">
                        <img
                          src={rel.featured_image || 'https://picsum.photos/400/250?random=' + rel.id}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-slate-800 text-xs leading-snug group-hover:text-bmk-primary transition-colors line-clamp-2">
                          {rel.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 mt-2 block">
                          {rel.reading_time || 3} min read
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </main>

          {/* Sidebar (4 Cols) */}
          <aside className="lg:col-span-4 space-y-8">
            {/* Request Quote Widget */}
            <div className="bg-gradient-to-br from-bmk-dark to-bmk-primary text-white p-6 rounded-2xl shadow-lg border border-white/10 sticky top-24">
              <span className="bg-bmk-orange text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block mb-3">
                Need Technical Assistance?
              </span>
              <h3 className="text-xl font-display font-bold text-white mb-2">
                Custom Instrumentation Consultation
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                Our application engineers will help you select the exact gauge, transmitter, or valve configuration for your operating conditions.
              </p>
              <Link to="/request-quote" className="block">
                <Button variant="primary" size="md" className="w-full bg-bmk-orange hover:bg-orange-600 text-white shadow-md">
                  Request Technical Quote
                </Button>
              </Link>
              <div className="text-center mt-4">
                <span className="text-[11px] text-slate-300">or call direct: </span>
                <a href="tel:+918735911233" className="text-xs font-bold text-white hover:underline">
                  +91 87359 11233
                </a>
              </div>
            </div>

            {/* Categories Widget */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
                Blog Categories
              </h3>
              <ul className="space-y-2 text-xs">
                {categories.map(c => (
                  <li key={c.id}>
                    <Link
                      to={`/blog/category/${c.slug}`}
                      className="flex items-center justify-between py-1.5 text-slate-600 hover:text-bmk-primary font-medium transition-colors"
                    >
                      <span>{c.name}</span>
                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        {c.post_count || 0}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;
