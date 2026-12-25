import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  retainSearchParams,
} from '@tanstack/react-router'

import { FLOORS } from '../building/floors'
import { ThemeProvider } from '../components/ThemeProvider'
import appCss from '../styles.css?url'

import { NotFound } from '../components/NotFound'
import { SeasonalManager } from '../components/SeasonalManager'
import { seasonalEvents } from '../data/seasonal'
import type { SeasonalConfig } from '../data/seasonal'

// The Japanese on the signs and in the drawings; asking for these characters
// only keeps the font to a few kilobytes.
const SIGN_TEXT =
  FLOORS.map((f) => f.ja).join('') +
  '昼夜替玉新刊らーめんにくま祝五月済申込書印本気？'
const GOOGLE_FONTS = 'https://fonts.googleapis.com/css2?display=swap'
const FONT_STYLES = [
  `${GOOGLE_FONTS}&family=Dela+Gothic+One&family=Klee+One:wght@400;600&family=Mali:wght@500;600`,
  `${GOOGLE_FONTS}&family=Zen+Kaku+Gothic+New:wght@900&text=${encodeURIComponent(SIGN_TEXT)}`,
]

function RootDocument({ children }: { children: React.ReactNode }) {
  const look = Route.useMatch({
    select: (m) => m.loaderData?.activeEvent?.look,
  })
  return (
    <html lang="en" data-look={look} suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
            (function() {
              try {
                var localValue = localStorage.getItem('theme');
                var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (localValue === 'dark' || (!localValue && systemDark)) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                } else {
                  document.documentElement.setAttribute('data-theme', 'light');
                }
              } catch (e) {}
            })();
          `,
          }}
        />
        {/* Added by script, so a slow font server never keeps the page blank */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
            ${JSON.stringify(FONT_STYLES)}.forEach(function(href) {
              var link = document.createElement('link');
              link.rel = 'stylesheet';
              link.href = href;
              document.head.appendChild(link);
            });
          `,
          }}
        />
        {/* Google Analytics */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-16FT90PTQ5"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-16FT90PTQ5');
            `,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootComponent() {
  const { activeEvent } = Route.useLoaderData()
  return (
    <ThemeProvider>
      <SeasonalManager initialConfig={activeEvent} />
      <Outlet />
    </ThemeProvider>
  )
}

export const Route = createRootRoute({
  // ?day=itsuki shows that day's site on any date, and stays on while browsing
  validateSearch: (search: Record<string, unknown>): { day?: string } =>
    seasonalEvents.some((event) => event.id === search.day)
      ? { day: search.day as string }
      : {},
  search: { middlewares: [retainSearchParams(['day'])] },
  loaderDeps: ({ search }) => ({ day: search.day }),
  loader: ({ deps }): { activeEvent: SeasonalConfig | null } => {
    const preview = seasonalEvents.find((event) => event.id === deps.day)
    if (preview) return { activeEvent: preview }

    // The date in Thailand (UTC+7), whatever clock the server or visitor has
    const now = new Date(Date.now() + 7 * 60 * 60 * 1000)
    const currentMonth = now.getUTCMonth() + 1 // 1-12
    const currentDay = now.getUTCDate()

    // Find the first event that matches the current date
    const activeEvent = seasonalEvents.find((event) => {
      const { startMonth, startDay, endMonth, endDay } = event.schedule

      if (startMonth < endMonth) {
        // Normal range (e.g. Oct to Dec)
        return (
          (currentMonth > startMonth ||
            (currentMonth === startMonth && currentDay >= startDay)) &&
          (currentMonth < endMonth ||
            (currentMonth === endMonth && currentDay <= endDay))
        )
      } else if (startMonth === endMonth) {
        // Same month range (e.g. Dec 1 to Dec 25, or Dec 25 to Dec 25)
        return (
          currentMonth === startMonth &&
          currentDay >= startDay &&
          currentDay <= endDay
        )
      } else {
        // Wrap around year (e.g. Dec to Jan)
        const afterStart =
          currentMonth > startMonth ||
          (currentMonth === startMonth && currentDay >= startDay)
        const beforeEnd =
          currentMonth < endMonth ||
          (currentMonth === endMonth && currentDay <= endDay)
        return afterStart || beforeEnd
      }
    })

    return {
      activeEvent: activeEvent || null,
    }
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Chokun - Fullstack Engineer',
      },
      {
        name: 'description',
        content:
          'Self-taught fullstack engineer from Thailand. Passionate about technology, infrastructure, and engineering.',
      },
      {
        name: 'robots',
        content: 'noimageindex',
      },
      {
        property: 'og:image',
        content: '',
      },
      {
        name: 'twitter:card',
        content: 'summary',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})
