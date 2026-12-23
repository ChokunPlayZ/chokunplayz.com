export function PhotoCredit({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-(--text-muted) ${className}`}>
      Photo delivered by{' '}
      <a
        href="https://pic.haus/"
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium underline underline-offset-2 hover:text-(--accent) transition-colors duration-200"
      >
        Pic.Haus
      </a>
    </p>
  )
}
