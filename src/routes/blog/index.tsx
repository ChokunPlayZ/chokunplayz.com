import { Link, createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/components/PageShell'
import { getBlogPosts } from '@/lib/blog'
import { formatPostDate } from '@/lib/format'

const POSTS_PER_PAGE = 5

interface BlogSearch {
  page: number
}

function parsePositivePage(value: unknown): number {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0)
    return value
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10)
    if (!Number.isNaN(parsed) && parsed > 0) return parsed
  }
  return 1
}

export const Route = createFileRoute('/blog/')({
  validateSearch: (search): BlogSearch => ({
    page: parsePositivePage(search.page),
  }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => {
    const allPosts = getBlogPosts()
    const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE))
    const page = Math.min(Math.max(deps.page, 1), totalPages)
    const start = (page - 1) * POSTS_PER_PAGE
    const posts = allPosts.slice(start, start + POSTS_PER_PAGE)
    return { posts, page, totalPages }
  },
  component: BlogIndexPage,
})

function BlogIndexPage() {
  const { posts, page, totalPages } = Route.useLoaderData()

  return (
    <PageShell
      floor="blog"
      room="books"
      title="Blog"
      intro={
        <p>
          Notes about engineering, infrastructure, and whatever I'm currently
          learning.
        </p>
      }
    >
      <div className="page-width">
        {posts.length === 0 ? (
          <p className="no-photos">
            No posts yet. Add a markdown file in <code>src/content/blog</code>{' '}
            to publish one.
          </p>
        ) : (
          <ol className="post-list">
            {posts.map((post) => (
              <li key={post.slug}>
                <h2>
                  <Link to="/blog/$slug" params={{ slug: post.slug }}>
                    {post.title}
                  </Link>
                </h2>
                <p className="post-meta">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  {post.tags.length > 0 && <span>{post.tags.join(', ')}</span>}
                </p>
                <p>{post.summary}</p>
              </li>
            ))}
          </ol>
        )}
        {totalPages > 1 && (
          <nav className="pages" aria-label="Pages">
            {page > 1 && (
              <Link className="btn" to="/blog" search={{ page: page - 1 }}>
                Newer
              </Link>
            )}
            <p>
              Page {page} of {totalPages}
            </p>
            {page < totalPages && (
              <Link className="btn" to="/blog" search={{ page: page + 1 }}>
                Older
              </Link>
            )}
          </nav>
        )}
      </div>
    </PageShell>
  )
}
