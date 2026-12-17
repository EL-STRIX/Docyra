import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, User, FileText } from 'lucide-react';
import { BLOG_POSTS } from '../../data/blogPosts.js';

export function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = ['All', 'Cardiology', 'Pediatrics', 'Healthcare Tech'];

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-12 pb-20">
      {/* Header (Preserved) */}
      <section className="pt-12 pb-14 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-text-primary tracking-tight">
            Docyra Health Articles
          </h1>
          <p className="text-base sm:text-lg text-neutral-text-secondary leading-relaxed max-w-2xl mx-auto">
            Evidence-based medical guidance, preventative care tips, and healthcare innovations written by certified practitioners.
          </p>

          {/* Search bar */}
          <div className="pt-4 max-w-md mx-auto">
            <div className="relative">
              <Search className="w-5 h-5 text-neutral-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search health topics..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-neutral-border text-sm text-neutral-text-primary placeholder:text-neutral-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter & Article Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Category Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-9 px-4 rounded-lg text-xs font-medium border transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.98] ${
                    isActive
                      ? 'bg-brand-primary text-white border-brand-primary'
                      : 'bg-white border-neutral-border text-neutral-text-secondary hover:border-brand-primary hover:text-neutral-text-primary'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-neutral-text-secondary tabular-nums">
            Showing <span className="font-semibold text-neutral-text-primary">{filteredPosts.length}</span>{' '}
            {filteredPosts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>

        {/* Articles Grid */}
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-border max-w-md mx-auto p-8 text-center space-y-4">
            <div className="w-10 h-10 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
              <FileText className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-neutral-text-primary">
                No articles match your search
              </h2>
              <p className="text-xs text-neutral-text-secondary">
                Try clearing your topic filter or searching with another keyword.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group bg-white rounded-2xl border border-neutral-border p-6 flex flex-col justify-between space-y-6 shadow-[0_1px_2px_rgba(26,46,46,0.04)] hover:border-brand-primary/60 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-brand-primary">{post.category}</span>
                    <span className="text-[#748282] tabular-nums">{post.readTime}</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-neutral-text-primary leading-snug group-hover:text-brand-primary transition-colors duration-150">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                    <p className="text-sm text-neutral-text-secondary leading-6 line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-neutral-text-secondary min-w-0">
                    <User className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{post.author}</span>
                  </div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover inline-flex items-center gap-1.5 shrink-0 transition-colors duration-150"
                  >
                    <span>Read article</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default BlogPage;
