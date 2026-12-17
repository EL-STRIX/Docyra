import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Calendar,
  User,
  ShieldCheck,
  Link2,
  Check,
} from 'lucide-react';
import { BLOG_POSTS } from '../../data/blogPosts.js';

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-neutral-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0];
  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const blocks = post.content
    .trim()
    .split('\n\n')
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-12 pb-20">
      {/* Article Header */}
      <section className="bg-white border-b border-neutral-border py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-text-secondary hover:text-brand-primary transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to all articles</span>
          </Link>

          <div className="space-y-4">
            <p className="text-sm font-medium text-brand-primary">
              {post.category}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-medium text-neutral-text-primary tracking-[-0.02em] leading-[1.15]">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-xs text-neutral-text-secondary border-t border-neutral-border tabular-nums">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-neutral-text-secondary" strokeWidth={1.5} />
                  <span className="font-medium text-neutral-text-primary">{post.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-neutral-text-secondary" strokeWidth={1.5} />
                  <span>{post.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-text-secondary" strokeWidth={1.5} />
                  <span>{post.readTime}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="h-9 px-3 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-semantic-success" strokeWidth={1.5} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4 text-neutral-text-secondary" strokeWidth={1.5} />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <article className="bg-white rounded-2xl border border-neutral-border p-6 sm:p-10 space-y-8 shadow-[0_1px_2px_rgba(26,46,46,0.04)]">
          {/* Lead Excerpt */}
          <p className="text-base sm:text-lg text-neutral-text-primary leading-7 border-l-2 border-brand-primary pl-4">
            {post.excerpt}
          </p>

          {/* Article Body */}
          <div className="space-y-5 text-sm sm:text-base text-neutral-text-secondary leading-7">
            {blocks.map((block, i) => {
              if (block.startsWith('### ')) {
                return (
                  <h2
                    key={i}
                    className="text-lg sm:text-xl font-semibold text-neutral-text-primary pt-4 border-t border-neutral-border"
                  >
                    {block.replace('### ', '')}
                  </h2>
                );
              }

              if (block.startsWith('- ')) {
                return (
                  <ul key={i} className="list-disc list-outside space-y-2 pl-5">
                    {block.split('\n').map((item, idx) => (
                      <li key={idx}>{renderInlineBold(item.replace(/^- /, ''))}</li>
                    ))}
                  </ul>
                );
              }

              if (/^\d+\.\s/.test(block)) {
                return (
                  <ol key={i} className="list-decimal list-outside space-y-2 pl-5">
                    {block.split('\n').map((item, idx) => (
                      <li key={idx}>{renderInlineBold(item.replace(/^\d+\.\s*/, ''))}</li>
                    ))}
                  </ol>
                );
              }

              return <p key={i}>{renderInlineBold(block)}</p>;
            })}
          </div>

          {/* Quiet Medical Guidance Note */}
          <div className="pt-6 border-t border-neutral-border flex items-start gap-3 text-xs text-neutral-text-secondary">
            <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="leading-5">
              <span className="font-medium text-neutral-text-primary">Medically reviewed guidance:</span>{' '}
              This article is for educational purposes and is not a substitute for professional medical diagnosis or treatment. Always consult a licensed physician.
            </p>
          </div>

          {/* Bottom CTA */}
          <div className="p-6 rounded-xl bg-neutral-bg border border-neutral-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-semibold text-sm text-neutral-text-primary">
                Have health questions or need a checkup
              </h3>
              <p className="text-xs text-neutral-text-secondary">
                Connect with verified specialists at our partner clinics today.
              </p>
            </div>
            <Link
              to="/doctors"
              className="h-10 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-xs inline-flex items-center gap-2 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shrink-0"
            >
              <span>Book a specialist</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </article>

        {/* Related Reading */}
        {relatedPosts.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-neutral-text-primary">
              More from Docyra journal
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/blog/${rel.slug}`}
                  className="bg-white rounded-xl border border-neutral-border p-5 flex flex-col justify-between space-y-4 hover:border-brand-primary transition-colors duration-150 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-brand-primary">{rel.category}</span>
                      <span className="text-[#748282] tabular-nums">{rel.readTime}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-neutral-text-primary group-hover:text-brand-primary transition-colors duration-150 leading-snug">
                      {rel.title}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-brand-primary inline-flex items-center gap-2">
                    <span>Read article</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default BlogDetailPage;
