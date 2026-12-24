import { Link, createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/components/PageShell'
import { getBlogPostBySlug } from '@/lib/blog'
import { formatPostDate } from '@/lib/format'

export const Route = createFileRoute('/blog/$slug')({
  loader: ({ params }) => ({
    post: getBlogPostBySlug(params.slug),
  }),
  component: BlogPostPage,
})

function readingTime(html: string): number {
  const words = html
    .replace(/<[^>]*>/g, ' ')
    .trim()
    .split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

function AllPosts() {
  return (
    <Link className="lk" to="/blog" search={{ page: 1 }}>
      All posts
    </Link>
  )
}

function BlogPostPage() {
  const { post } = Route.useLoaderData()

  if (!post) {
    return (
      <PageShell
        floor="blog"
        room="books"
        title="Post not found"
        intro={<p>This post does not exist or is not published.</p>}
      >
        <div className="page-width">
          <AllPosts />
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell
      floor="blog"
      room="books"
      title={post.title}
      intro={
        <p className="post-meta">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <span>{readingTime(post.html)} min read</span>
          {post.tags.length > 0 && <span>{post.tags.join(', ')}</span>}
        </p>
      }
    >
      <article className="page-width">
        {post.summary && <p className="post-summary">{post.summary}</p>}
        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
        <footer className="post-foot">
          <AllPosts />
        </footer>
      </article>
    </PageShell>
  )
}
