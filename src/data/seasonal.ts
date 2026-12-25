/** A day that repaints the whole site. The drawings are in src/building/party.ts. */
export type DayLook = 'birthday' | 'itsuki'

export interface SeasonalEvent {
  /** Also previews the event on any day: ckl.moe/?day=itsuki */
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
  look?: DayLook
  /** One line under the greeting. */
  note?: string
}

const birthday = (id: string, month: number, day: number): SeasonalEvent => ({
  id,
  schedule: { startMonth: month, startDay: day, endMonth: month, endDay: day },
  waifu: { enabled: false, url: '', position: 'bottom-left' },
  snow: { enabled: false, intensity: 0 },
})

export const seasonalEvents: Array<SeasonalEvent> = [
  // 1. Itsuki's day: the whole site is hers
  // Higher priority because it appears first
  {
    id: 'itsuki',
    schedule: {
      startMonth: 5,
      startDay: 6,
      endMonth: 5,
      endDay: 6,
    },
    waifu: {
      enabled: true,
      url: '/waifu/itsuki.webp',
      alt: 'Itsuki Nakano peeking in from the corner',
      position: 'bottom-left',
      styles: {
        marginBottom: '0px',
        marginRight: '0px',
        transform: 'scale(1) translate(0px, 0px)',
      },
    },
    snow: {
      enabled: false,
      intensity: 0,
    },
    look: 'itsuki',
    note: 'Happy birthday, Itsuki! The whole building is yours today, and so are the meat buns.',
  },

  // My own birthday
  {
    ...birthday('birthday', 6, 22),
    look: 'birthday',
    note: "It's my birthday today! Have some cake.",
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
      enabled: true,
      url: '/waifu/itsuki-santa.webp',
      alt: 'Itsuki Nakano in a Santa hat, pouting in the corner',
      position: 'bottom-left',
    },
    snow: {
      enabled: true,
      intensity: 50, // Light background snow
    },
  },
]

// Helper type for the active config used in components
export type SeasonalConfig = SeasonalEvent
