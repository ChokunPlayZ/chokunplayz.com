import { Link } from '@tanstack/react-router'
import { memo, useEffect, useRef, useState } from 'react'
import { ThemeToggle } from '../ThemeToggle'
import { CopyLine } from './CopyLine'
import { FloorBadge } from './FloorBadge'
import { Balloons, Confetti, RoofBunting } from './Party'
import { RoofSnow, SnowCap } from './Snow'
import { StudioPhotos } from './StudioPhotos'
import { HangingPrint } from './HangingPrint'
import { Typing } from './Typing'
import type { Floor, FloorId } from '@/building/floors'
import type { RoomName } from '@/building/rooms'
import type { DayLook, SeasonalConfig } from '@/data/seasonal'
import type { BlogPostMeta } from '@/lib/blog'
import { mountBuilding } from '@/building/building'
import { FLOORS, floorById } from '@/building/floors'
import { experiences, profile, projects, socials, sshKey } from '@/data/site'
import { formatPostDate } from '@/lib/format'

/** Where the drawing engine stands a room up. React never changes its inside. */
function Stage({
  room,
  children,
}: {
  room: RoomName
  children?: React.ReactNode
}) {
  return (
    <div className="stage" data-room={room}>
      <div className="open" aria-hidden="true" />
      {children}
    </div>
  )
}

/** A room between a floor slab and two cut walls. */
function Cell({
  className = '',
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={`cell room ${className}`}>
      <div className="slab" />
      <u />
      <u />
      {children}
    </div>
  )
}

/** Rides to a floor and hands the keyboard over to it. */
function rideTo(id: FloorId) {
  const floor = document.getElementById(id)
  if (!floor) return
  const { top, height } = floor.getBoundingClientRect()
  /* the wall is cut open at 74% of the screen, so a floor reads best above that */
  const line = innerHeight * 0.74
  const space = height > line ? 16 : line - height
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
  window.scrollTo({
    top: id === 'roof' ? 0 : scrollY + top - space,
    behavior: reduce ? 'auto' : 'smooth',
  })
  const heading = floor.querySelector<HTMLElement>('h1,h2,h3')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

function Signs({
  current,
  snow = false,
  onRide,
}: {
  current: FloorId
  snow?: boolean
  onRide?: () => void
}) {
  return (
    <ol className="signs">
      {FLOORS.map((floor) => (
        <li key={floor.id}>
          <a
            href={`#${floor.id}`}
            aria-current={floor.id === current ? 'true' : undefined}
            onClick={(e) => {
              e.preventDefault()
              onRide?.()
              rideTo(floor.id)
            }}
          >
            <b lang="ja" aria-hidden="true">
              {floor.ja}
            </b>
            <small>{floor.no}</small>
            <span>{floor.name}</span>
          </a>
          {snow && <SnowCap seed={floor.name} />}
        </li>
      ))}
    </ol>
  )
}

/** Phones and tablets: a button that opens the floor directory. */
function Lift({ floor }: { floor: Floor }) {
  const directory = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        className="lift"
        aria-haspopup="dialog"
        onClick={() => directory.current?.showModal()}
      >
        <b>{floor.no}</b>
        {floor.name}
        <span className="sr-only">, open the floor directory</span>
      </button>
      <dialog
        ref={directory}
        className="directory"
        aria-label="Floor directory"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Signs current={floor.id} onRide={() => directory.current?.close()} />
      </dialog>
    </>
  )
}

function greetingLetters(text: string) {
  return Array.from(text, (letter, index) => (
    <span
      key={index}
      style={{ '--step': index / (text.length - 1) } as React.CSSProperties}
    >
      {letter}
    </span>
  ))
}

function Greeting() {
  const english = `Hello, I'm ${profile.name}`
  const [greeting, setGreeting] = useState('こんにちは')

  function updateGreeting() {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) setGreeting('おはよう')
    else if (hour >= 11 && hour < 18) setGreeting('こんにちは')
    else setGreeting('こんばんは')
  }

  return (
    <h1 onPointerEnter={updateGreeting} aria-label={english}>
      <span aria-hidden="true">{greetingLetters(english)}</span>
      <span lang="ja" aria-hidden="true">
        {greetingLetters(`${greeting}、チョウクンです`)}
      </span>
    </h1>
  )
}

const Roof = memo(function Roof({ event }: { event: SeasonalConfig | null }) {
  return (
    <section className="roof" id="roof">
      <Stage room="roof" />
      <div className="hello">
        <Greeting />
        <Typing />
        {event?.note && <p className="say note">{event.note}</p>}
        <p className="say">{profile.intro}</p>
        <ul className="soc" aria-label="Find me on">
          {socials.map((s) => (
            <li
              key={s.name}
              className={s.name.length < 3 ? 'short' : undefined}
            >
              <a className="lk" href={s.url}>
                {s.name}
              </a>
            </li>
          ))}
        </ul>
        <Link className="read" to="/blog" search={{ page: 1 }}>
          Read the blog
        </Link>
      </div>
      {event?.snow.enabled && <RoofSnow />}
      {event?.look && <RoofBunting look={event.look} />}
      {event?.look === 'birthday' && <Balloons />}
      {event?.look && <Confetti look={event.look} />}
      {event?.waifu.enabled && (
        <div className="corner">
          <img src={event.waifu.url} alt={event.waifu.alt ?? ''} />
        </div>
      )}
    </section>
  )
})

const Floors = memo(function Floors({
  posts,
  look,
}: {
  posts: Array<BlogPostMeta>
  look?: DayLook
}) {
  const itsuki = look === 'itsuki'
  return (
    <div className="floors">
      <section className="row" id="about">
        <div className="terrace">
          <Stage room="terrace" />
        </div>
        <Cell>
          <div className="cap">
            <FloorBadge floor="about" />
            <h2>About me</h2>
            <p>{profile.about}</p>
          </div>
          <Stage room="about" />
        </Cell>
      </section>

      <section
        className="row"
        id="schools"
        aria-label="Schools"
        style={{ '--n': experiences.length } as React.CSSProperties}
      >
        {experiences.map((school, i) => (
          <Cell key={school.company} className={school.room}>
            <div className="board">
              {i === 0 && <FloorBadge floor="schools" />}
              <h3>{school.company}</h3>
              <p className="when">{school.period}</p>
              <p>{school.description}</p>
            </div>
            <Stage room={school.room} />
          </Cell>
        ))}
      </section>

      <section className="row" id="projects">
        <Cell className="flow">
          <Stage room="parts" />
          <div className="cab">
            <header>
              <FloorBadge floor="projects" />
              <h2>Things I've made</h2>
              <p>Mostly open source, so help yourself to the parts.</p>
            </header>
            <ol>
              {projects.map((project) => (
                <li key={project.name}>
                  <span
                    className="ic"
                    aria-hidden="true"
                    data-kind={project.old ? 'old' : project.type}
                    data-seed={project.name}
                  />
                  <div>
                    <div className="hd">
                      <h3>{project.name}</h3>
                      {project.links.map((l) => (
                        <a
                          key={l.url}
                          className="lk"
                          href={l.url}
                          aria-label={`${l.label}, ${project.name}`}
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                    <p>{project.description}</p>
                    <p className="tech">{project.tech.join(', ')}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="kick" />
        </Cell>
      </section>

      <section className="row" id="photos">
        <Cell className="flow">
          <div className="cap">
            <FloorBadge floor="photos" />
            <h2>I take photos too</h2>
            <p>
              These come from my own PicHaus, the photo hosting and sharing
              service I'm building for photographers. If you shoot, have a look.
            </p>
            <p className="go">
              <a className="lk" href="https://pic.haus/">
                Visit PicHaus
              </a>
              <Link className="lk" to="/photos" search={{ album: undefined }}>
                More of my photos
              </Link>
            </p>
          </div>
          <Stage room="studio">
            <HangingPrint print={itsuki ? 'glasses' : 'ramen'} />
          </Stage>
          <StudioPhotos />
        </Cell>
      </section>

      <section className="row" id="blog">
        <Cell>
          <div className="rack">
            <FloorBadge floor="blog" />
            <h2>From my blog</h2>
            <ol>
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link to="/blog/$slug" params={{ slug: post.slug }}>
                    <b>{post.title}</b>
                    <time dateTime={post.date}>
                      {formatPostDate(post.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ol>
            <Link className="more" to="/blog" search={{ page: 1 }}>
              Read all my posts
            </Link>
          </div>
          <Stage room="books">{itsuki && <HangingPrint print="bun" />}</Stage>
        </Cell>
      </section>

      <section className="row" id="contact">
        <Cell>
          <div className="post">
            <div className="cap">
              <FloorBadge floor="contact" />
              <h2>Drop me a line</h2>
              <p>Pick a letterbox. They all reach me.</p>
            </div>
            <ul className="boxes">
              {socials.map((s) => (
                <li key={s.name}>
                  <a href={s.url}>
                    {s.name}
                    <span>{s.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Stage room="lobby" />
        </Cell>
      </section>

      <section className="row" id="ssh">
        <div className="gap" />
        <Cell>
          <div className="cap">
            <FloorBadge floor="ssh" />
            <h2>My SSH key</h2>
            <p>
              For the brave souls who want to give me access to their server.
            </p>
            <CopyLine text={sshKey.publicKey} label="Copy the key" />
            <CopyLine
              intro="Or let your server fetch it:"
              text={sshKey.oneLiner}
              label="Copy the command"
            />
          </div>
          <Stage room="keys">{itsuki && <HangingPrint print="pixel" />}</Stage>
        </Cell>
      </section>

      <div className="shaft" aria-hidden="true" />
      <div className="cut" aria-hidden="true" />
    </div>
  )
})

/**
 * The homepage: a small building in Akihabara, cut open as you scroll down.
 * React writes the words, src/building draws the rooms around them.
 */
export function Building({
  posts,
  event,
}: {
  posts: Array<BlogPostMeta>
  event: SeasonalConfig | null
}) {
  const root = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState<FloorId>('roof')

  useEffect(() => mountBuilding(root.current!, { onFloor: setCurrent }), [])

  return (
    <div
      ref={root}
      className={event?.waifu.enabled ? 'building party' : 'building'}
    >
      <div className="sky" aria-hidden="true" />
      <div className="city" aria-hidden="true" />
      <ThemeToggle />
      <main className="plot">
        <Roof event={event} />
        <div className="wrap">
          <nav className="side" aria-label="Every floor of the building">
            <div className="tower">
              <Signs current={current} snow={event?.snow.enabled} />
            </div>
          </nav>
          <Floors posts={posts} look={event?.look} />
        </div>
        <div className="earth" aria-hidden="true" />
        <footer className="foot">
          <p>
            That's the bottom. The building is made up, but everything I told
            you in it is true. Thanks for riding all the way down.
          </p>
        </footer>
      </main>
      <Lift floor={floorById(current)} />
    </div>
  )
}
