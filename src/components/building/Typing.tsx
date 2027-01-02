import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { profile } from '@/data/site'

const TYPE_MS = 72
const ERASE_MS = 34
/** The title each round ends on. It links to the photos. */
const REST_TITLE = 'Photographer'

function Title({ title }: { title: string }) {
  return title === REST_TITLE ? (
    <Link to="/photos" search={{ album: undefined }}>
      {title}
    </Link>
  ) : (
    <>{title}</>
  )
}

/**
 * Types the titles in turn for as long as it's on screen. All titles are laid
 * out up front and uncovered letter by letter with transforms, so typing never
 * causes layout.
 */
export function Typing() {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
    let stopped = false
    let onScreen = true
    let live: Array<Animation> = []
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting
      for (const a of live)
        if (a.playState !== 'finished') {
          if (onScreen) a.play()
          else a.pause()
        }
    })
    seen.observe(el)

    const play = async (animations: Array<Animation>) => {
      live = animations
      if (!onScreen) for (const a of live) a.pause()
      await Promise.all(live.map((a) => a.finished))
    }

    const run = async () => {
      await document.fonts.ready
      if (stopped) return
      const caret = el.querySelector<HTMLElement>('.caret')!
      const words = [...el.querySelectorAll<HTMLElement>('.word')]
      // measured on every use: folding a phone or a late font resizes the text
      const measure = (word: HTMLElement) => {
        const text = document
          .createTreeWalker(word, NodeFilter.SHOW_TEXT)
          .nextNode() as Text
        const range = document.createRange()
        // from the inner span, which moves together with the text
        const left = word.firstElementChild!.getBoundingClientRect().left
        const stops = [0]
        for (let i = 1; i <= text.length; i++) {
          range.setStart(text, 0)
          range.setEnd(text, i)
          stops.push(range.getBoundingClientRect().right - left)
        }
        return { stops, width: word.offsetWidth }
      }
      const type = async (word: HTMLElement, erase = false) => {
        const { stops, width } = measure(word)
        const steps = erase ? [...stops].reverse() : stops
        const n = steps.length
        const frames = (at: (x: number) => number): Array<Keyframe> => [
          ...steps.map((x, i) => ({
            transform: `translateX(${at(x)}px)`,
            offset: i / n,
            easing: 'step-end',
          })),
          { transform: `translateX(${at(steps[n - 1])}px)`, offset: 1 },
        ]
        const timing: KeyframeAnimationOptions = {
          duration: n * (erase ? ERASE_MS : TYPE_MS),
          fill: 'forwards',
        }
        word.classList.add('on')
        await play([
          word.animate(
            frames((x) => x - width),
            timing,
          ),
          word.firstElementChild!.animate(
            frames((x) => width - x),
            timing,
          ),
          caret.animate(
            frames((x) => x),
            timing,
          ),
        ])
        if (erase) word.classList.remove('on')
      }
      const blink = () =>
        play([
          caret.animate(
            [
              { opacity: 1, offset: 0, easing: 'step-end' },
              { opacity: 0, offset: 0.5, easing: 'step-end' },
              { opacity: 1, offset: 1 },
            ],
            { duration: 800, iterations: 2 },
          ),
        ])

      const rest = profile.titles.indexOf(REST_TITLE)
      const order = [
        ...words.map((_, i) => i).filter((i) => i !== rest),
        ...(rest < 0 ? [] : [rest]),
      ]
      while (order.length)
        for (const i of order) {
          await type(words[i])
          // don't erase the link while someone is about to use it
          do await blink()
          while (words[i].matches(':hover, :focus-within'))
          await type(words[i], true)
        }
    }
    // Cancelling the animations on unmount rejects `finished`; that's the exit.
    run().catch(() => {})

    return () => {
      stopped = true
      seen.disconnect()
      for (const a of el.getAnimations({ subtree: true })) a.cancel()
    }
  }, [])

  return (
    <>
      <p className="typing" ref={ref}>
        <span className="sr-only">I'm a {profile.titles.join(', ')}</span>
        <span aria-hidden="true">I'm a&nbsp;</span>
        {/* zero-width, so the words start wherever the prefix ends */}
        <span className="words">
          {profile.titles.map((title) => (
            <span
              key={title}
              className="word"
              aria-hidden={title === REST_TITLE ? undefined : true}
            >
              <span>
                <Title title={title} />
              </span>
            </span>
          ))}
          <span className="caret" />
        </span>
      </p>
      {/* shown instead when the reader asked for less motion */}
      <p className="typing-still">
        I'm a{' '}
        {profile.titles.map((title, i) => (
          <span key={title}>
            {i > 0 && (i === profile.titles.length - 1 ? ' and ' : ', ')}
            <Title title={title} />
          </span>
        ))}
      </p>
    </>
  )
}
