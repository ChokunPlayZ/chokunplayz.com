import { PageShell } from './PageShell'

export function NotFound() {
  return (
    <PageShell
      floor="ssh"
      room="keys"
      title="Page not found"
      intro={
        <p>
          None of these keys open it. The page you are looking for doesn't exist
          or has been moved.
        </p>
      }
    >
      {null}
    </PageShell>
  )
}
