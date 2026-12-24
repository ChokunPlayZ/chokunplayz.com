import { useTheme } from './ThemeProvider'

/** The day and night switch: 昼 is day, 夜 is night. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle"
      aria-pressed={theme === 'dark'}
      aria-label="Night mode"
    >
      <span lang="ja" aria-hidden="true">
        昼
      </span>
      <span lang="ja" aria-hidden="true">
        夜
      </span>
    </button>
  )
}
