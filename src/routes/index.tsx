import { createFileRoute, getRouteApi } from '@tanstack/react-router'
import { Building } from '../components/building/Building'
import { getBlogPosts } from '../lib/blog'

const POSTS_ON_RACK = 5

export const Route = createFileRoute('/')({
  loader: () => ({ posts: getBlogPosts().slice(0, POSTS_ON_RACK) }),
  component: HomePage,
})

const rootRoute = getRouteApi('__root__')

function HomePage() {
  const { posts } = Route.useLoaderData()
  const { activeEvent } = rootRoute.useLoaderData()
  return <Building posts={posts} event={activeEvent} />
}
