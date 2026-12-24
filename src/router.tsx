import { createRouter } from '@tanstack/react-router'
import { NotFound } from './components/NotFound'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

/** A swipe back on iOS already moves the pages, so ours would play twice. */
let swiped = false
if (typeof window !== 'undefined')
  window.addEventListener('popstate', (e) => {
    swiped = e.hasUAVisualTransition
  })

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    context: {},
    defaultNotFoundComponent: NotFound,

    scrollRestoration: true,
    /* start loading a page as soon as its link is pointed at or touched */
    defaultPreload: 'intent',
    /* the fade itself is in styles.css */
    defaultViewTransition: {
      types: ({ fromLocation, hrefChanged }) => {
        const skip = swiped || !fromLocation || !hrefChanged
        swiped = false
        return skip ? false : ['page']
      },
    },
    defaultPreloadStaleTime: 0,
  })

  return router
}
