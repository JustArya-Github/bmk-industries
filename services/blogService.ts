export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  seo_title?: string;
  meta_description?: string;
  post_count?: number;
  created_at?: string;
}

export interface BlogTag {
  id: number;
  name: string;
  slug: string;
  seo_title?: string;
  meta_description?: string;
  post_count?: number;
  created_at?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image?: string;
  featured_image_alt?: string;
  author_name: string;
  category_id?: number | null;
  category_name?: string;
  category_slug?: string;
  status: 'draft' | 'published' | 'scheduled';
  published_at?: string;
  reading_time: number;
  is_featured: boolean | number;
  is_pinned: boolean | number;
  view_count: number;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  secondary_keywords?: string;
  canonical_url?: string;
  robots_index?: boolean | number;
  robots_follow?: boolean | number;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
  tags?: BlogTag[];
  related_posts?: Partial<BlogPost>[];
  created_at?: string;
  updated_at?: string;
}

export interface BlogListResponse {
  posts: BlogPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats?: {
    total: number;
    published: number;
    draft: number;
    scheduled: number;
  };
}

const getAdminToken = (): string => sessionStorage.getItem('bmk_admin_token') || '';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'X-Admin-Token': getAdminToken(),
});

async function safeFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Server error ${res.status}: ${res.statusText}`);
  }
  if (!res.ok && data?.error) {
    throw new Error(data.error);
  }
  return data as T;
}

export const blogService = {
  // Posts
  async getPosts(params: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    tag?: string;
    search?: string;
    featured?: number;
  } = {}): Promise<BlogListResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append('page', String(params.page));
    if (params.limit) query.append('limit', String(params.limit));
    if (params.status) query.append('status', params.status);
    if (params.category) query.append('category', params.category);
    if (params.tag) query.append('tag', params.tag);
    if (params.search) query.append('search', params.search);
    if (params.featured !== undefined) query.append('featured', String(params.featured));

    return safeFetch<BlogListResponse>(`/api/blogs/?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
  },

  async getPostBySlug(slug: string): Promise<BlogPost | { redirect: true; new_slug: string }> {
    return safeFetch<BlogPost | { redirect: true; new_slug: string }>(`/api/blogs/?slug=${encodeURIComponent(slug)}`, {
      headers: getAuthHeaders(),
    });
  },

  async getPostById(id: number): Promise<BlogPost> {
    return safeFetch<BlogPost>(`/api/blogs/?id=${id}`, {
      headers: getAuthHeaders(),
    });
  },

  async createPost(post: Partial<BlogPost> & { tag_ids?: number[] }): Promise<{ success: boolean; id: number; slug: string }> {
    return safeFetch('/api/blogs/', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(post),
    });
  },

  async updatePost(post: Partial<BlogPost> & { tag_ids?: number[] }): Promise<{ success: boolean; id: number; slug: string }> {
    return safeFetch('/api/blogs/', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(post),
    });
  },

  async deletePost(id: number): Promise<{ success: boolean; message: string }> {
    return safeFetch(`/api/blogs/?id=${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },

  // Categories
  async getCategories(): Promise<BlogCategory[]> {
    return safeFetch<BlogCategory[]>('/api/blog_categories/');
  },

  async createCategory(cat: Partial<BlogCategory>): Promise<{ success: boolean; id: number; slug: string }> {
    return safeFetch('/api/blog_categories/', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(cat),
    });
  },

  async updateCategory(cat: Partial<BlogCategory>): Promise<{ success: boolean }> {
    return safeFetch('/api/blog_categories/', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(cat),
    });
  },

  async deleteCategory(id: number): Promise<{ success: boolean }> {
    return safeFetch(`/api/blog_categories/?id=${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },

  // Tags
  async getTags(): Promise<BlogTag[]> {
    return safeFetch<BlogTag[]>('/api/blog_tags/');
  },

  async createTag(tag: Partial<BlogTag>): Promise<{ success: boolean; id: number; slug: string }> {
    return safeFetch('/api/blog_tags/', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(tag),
    });
  },

  async updateTag(tag: Partial<BlogTag>): Promise<{ success: boolean }> {
    return safeFetch('/api/blog_tags/', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(tag),
    });
  },

  async deleteTag(id: number): Promise<{ success: boolean }> {
    return safeFetch(`/api/blog_tags/?id=${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
};
