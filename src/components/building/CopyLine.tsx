import { useRef, useState } from 'react'

/** A line of code with a button that copies it. */
export function CopyLine({
  text,
  label,
  intro,
}: {
  text: string
  label: string
  intro?: string
}) {
  const code = useRef<HTMLElement>(null)
  const [note, setNote] = useState<string | null>(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setNote('Copied')
    } catch {
      getSelection()?.selectAllChildren(code.current!)
      setNote('Selected, now press Ctrl+C')
    }
    setTimeout(() => setNote(null), 1800)
  }

  return (
    <div className="slip">
      {intro && <p>{intro}</p>}
      <code ref={code}>{text}</code>
      <button type="button" className="btn" onClick={copy}>
        <span aria-live="polite">{note ?? label}</span>
      </button>
    </div>
  )
}
