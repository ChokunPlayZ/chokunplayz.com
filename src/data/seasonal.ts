export interface SeasonalEvent {
  id: string
  schedule: {
    startMonth: number
    startDay: number
    endMonth: number
    endDay: number
  }
  waifu: {
    enabled: boolean
    url: string
    alt?: string
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
    styles?: React.CSSProperties
  }
  snow: {
    enabled: boolean
    intensity: number
  }
}

const birthday = (id: string, month: number, day: number): SeasonalEvent => ({
  id,
  schedule: { startMonth: month, startDay: day, endMonth: month, endDay: day },
  waifu: { enabled: false, url: '', position: 'bottom-left' },
  snow: { enabled: false, intensity: 0 },
})

export const seasonalEvents: Array<SeasonalEvent> = [
  // 1. Specific Event: The Quints (Christmas Special)
  // Higher priority because it appears first
  {
    id: 'the-quints-birthday',
    schedule: {
      startMonth: 5,
      startDay: 6,
      endMonth: 5,
      endDay: 6,
    },
    waifu: {
      enabled: true,
      url: '/waifu/the-quints.png', // User's custom URL
      alt: 'The five Nakano sisters peeking in from the corner',
      position: 'bottom-left',
      styles: {
        marginBottom: '0px',
        marginRight: '0px',
        transform: 'scale(1) translate(0px, 0px)',
      },
    },
    snow: {
      enabled: false,
      intensity: 0, // More intense snow for the special day
    },
  },

  // 2. Other birthdays: nothing shows until there is art for the day.
  // Put the picture in public/waifu, set its url and turn `enabled` on.
  birthday('marin-kitagawa-birthday', 3, 5),
  birthday('kaoruko-waguri-birthday', 7, 22),
  birthday('mahiru-shiina-birthday', 12, 6),

  // 3. Broad Event: Winter Season
  // Lower priority, covers a wider range
  {
    id: 'winter-season',
    schedule: {
      startMonth: 12,
      startDay: 24,
      endMonth: 1,
      endDay: 15,
    },
    waifu: {
      enabled: false, // No waifu generally
      url: '',
      position: 'bottom-right',
    },
    snow: {
      enabled: true,
      intensity: 50, // Light background snow
    },
  },
]

// Helper type for the active config used in components
export type SeasonalConfig = SeasonalEvent
