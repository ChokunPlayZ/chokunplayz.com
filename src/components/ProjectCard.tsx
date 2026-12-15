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
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} ${link.label}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-(--accent)/10 hover:bg-(--accent)/20 border border-(--accent)/30 hover:border-(--accent)/60 text-(--text-primary) text-xs font-medium transition-colors"
            >
              {link.label}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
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
