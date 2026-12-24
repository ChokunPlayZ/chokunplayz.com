import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Camera,
  Car,
  Cloud,
  Cpu,
  Film,
  HardDrive,
  Heart,
  Mail,
  MapPin,
  Monitor,
  Scissors,
  Server,
  TriangleAlert,
  Wifi,
  Wrench,
  Youtube,
  Zap,
} from 'lucide-react'
import { ThemeToggle } from '../components/ThemeToggle'
import type { LucideIcon } from 'lucide-react'

export const Route = createFileRoute('/partner-perks')({
  head: () => ({
    meta: [
      { title: 'Partner Perks, Chokun' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: PartnerPerks,
})

interface Perk {
  icon: LucideIcon
  title: string
  description: string
}

const SERVICES: Array<Perk> = [
  {
    icon: Car,
    title: 'Personal Driver',
    description:
      "On-call transportation to anywhere you need to go, I'm not letting another girl touch a car so please just sit and relax.",
  },
  {
    icon: Zap,
    title: 'Electrician',
    description: 'Fixing lights, switches, and anything that sparks.',
  },
  {
    icon: Wrench,
    title: 'Plumber',
    description: "Handling leaks and clogs so you don't have to.",
  },
  {
    icon: Wifi,
    title: 'Internet Guy',
    description: 'Guaranteed 99.9% uptime and tech support. 24/7',
  },
  {
    icon: Monitor,
    title: 'Computer Tech',
    description:
      'Hardware repairs, software fixes, and custom builds (hardware is expensive, bring your own).',
  },
  {
    icon: Camera,
    title: 'Photographer',
    description: 'Professional photo shoots for your Instagram.',
  },
]

const ACCESS: Array<Perk> = [
  {
    icon: HardDrive,
    title: '36TB NAS Access',
    description: 'Unlimited storage, for files and photo backups.',
  },
  {
    icon: Film,
    title: 'Personal Media Collection',
    description: '200+ Anime, 60+ Movies, growing daily.',
  },
  {
    icon: Youtube,
    title: 'YouTube Premium',
    description: "there's one free slot.",
  },
  {
    icon: Server,
    title: 'Web Hosting & Compute',
    description: 'Free resources for your silly projects.',
  },
  {
    icon: Cloud,
    title: 'iCloud+ Subscription',
    description: "if you're an apple sheep, welcome.",
  },
  {
    icon: Mail,
    title: 'Custom Email',
    description: 'Your own @ckl.moe email address.',
  },
  {
    icon: MapPin,
    title: 'Real-time Location',
    description:
      "other guys hesitant when giving you this, I'm not going anywhere anyway. (iSheep only)",
  },
  {
    icon: Cpu,
    title: 'Hardware Lab Access',
    description:
      'Full access to my lab and extensive microcontroller collection.',
  },
]

const MUST_HAVES = [
  'A girl',
  'Must breathe (negotiable)',
  'Patient (required) (I can be very annoying so please be patient)',
  'Can tolerate me spending a lot of money on hardware',
]

const BONUS_POINTS = [
  'Collects Manga',
  'Collects Figures',
  'Reads Light Novels',
  'Likes to watch anime',
  'Codes',
]

function PartnerPerks() {
  return (
    <main className="perks">
      <ThemeToggle />
      <header>
        <Heart aria-hidden="true" />
        <h1>Partner Perks</h1>
        <p>Exclusive benefits package for my special one.</p>
        <p>Terms and conditions apply (mostly hugs).</p>
      </header>
      <CouponSheet title="Personal Services" perks={SERVICES} />
      <CouponSheet
        title="Tech & Media Access"
        perks={ACCESS}
        firstNumber={SERVICES.length + 1}
      />
      <p className="more">...and more to come!</p>
      <Application />
    </main>
  )
}

function CouponSheet({
  title,
  perks,
  firstNumber = 1,
}: {
  title: string
  perks: Array<Perk>
  firstNumber?: number
}) {
  return (
    <section className="coupons">
      <h2>{title}</h2>
      <ul>
        {perks.map((perk, i) => (
          <Coupon key={perk.title} perk={perk} number={firstNumber + i} />
        ))}
      </ul>
      <Scissors className="scissors" aria-hidden="true" />
    </section>
  )
}

/** Redeeming one stamps it 済, "done". It can be used again, of course. */
function Coupon({ perk, number }: { perk: Perk; number: number }) {
  const [redeemed, setRedeemed] = useState(false)
  const { icon: Icon, title, description } = perk

  return (
    <li>
      <div>
        <h3>
          <Icon aria-hidden="true" />
          {title}
        </h3>
        <p>{description}</p>
      </div>
      <button
        type="button"
        aria-pressed={redeemed}
        aria-label={`Redeem ${title}`}
        onClick={() => setRedeemed(!redeemed)}
      >
        <small>No. {String(number).padStart(2, '0')}</small>
        {redeemed ? (
          <span className="hanko" lang="ja">
            済
          </span>
        ) : (
          <span>Redeem</span>
        )}
      </button>
    </li>
  )
}

function Application() {
  const [applied, setApplied] = useState(false)

  return (
    <section className="application">
      <h2>
        Requirements <i lang="ja">申込書</i>
      </h2>
      <div className="boxes">
        <Checklist title="Must Haves" items={MUST_HAVES} />
        <Checklist title="Bonus Points" items={BONUS_POINTS} />
      </div>
      <div className="note">
        <TriangleAlert aria-hidden="true" />
        <div>
          <h3>Important Note</h3>
          <p>
            For the love of god, please have a clear plan when going anywhere.
            Don't change the plan every second. My GPS runs on logic, not vibes.
          </p>
        </div>
      </div>
      <blockquote>
        "My mom said having me around make her life much easier, you get all
        that and more."
      </blockquote>
      <div className="sign">
        <div aria-live="polite">
          {applied ? (
            <p>Why are you clicking this anyway?</p>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => setApplied(true)}
            >
              Apply Now
            </button>
          )}
        </div>
        <div className="seal" lang="ja" aria-hidden="true">
          {applied ? <span className="hanko">本気？</span> : '印'}
        </div>
      </div>
    </section>
  )
}

function Checklist({ title, items }: { title: string; items: Array<string> }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {items.map((item) => (
        <label key={item}>
          <input type="checkbox" />
          {item}
        </label>
      ))}
    </fieldset>
  )
}
