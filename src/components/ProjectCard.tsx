import { ArrowUpRight } from 'lucide-react'
import { TechBadge } from './TechBadge'

interface ProjectLink {
  label: string
  url: string
}

interface ProjectCardProps {
  name: string
  description: string
  links: ReadonlyArray<ProjectLink>
  tech: ReadonlyArray<string>
}

export function ProjectCard({
  name,
  description,
  links,
  tech,
}: ProjectCardProps) {
  return (
    <div className="group relative flex flex-col h-full p-6 rounded-2xl glass-panel card-shine card-glow hover:-translate-y-1.5 transition-all duration-300">
      {/* Top accent line */}
      <div className="absolute top-0 left-8 right-8 h-px bg-linear-to-r from-transparent via-(--accent)/35 to-transparent pointer-events-none" />

      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xl font-bold text-(--text-primary) leading-tight">
          {name}
        </h3>
      </div>

      <p className="text-(--text-secondary) mb-4 leading-relaxed grow text-sm">
        {description}
      </p>

      {links.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 text-sm font-medium">
          {links.map((link, index) => (
            <span key={link.url} className="inline-flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-(--text-muted)/50">
                  |
                </span>
              )}
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} ${link.label}`}
                className="inline-flex items-center gap-1 text-(--accent) hover:underline underline-offset-4"
              >
                {link.label}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-auto">
        {tech.map((t) => (
          <TechBadge key={t} name={t} />
        ))}
      </div>
    </div>
  )
}
