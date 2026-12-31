import { Poster } from "@/components/cards/poster";
import type { ProjectCardDTO } from "@/lib/content/types";
import { PROJECT_STATUS_LABELS } from "@/lib/labels";
import { cn, formatDate } from "@/lib/utils";

const DOT: Record<ProjectCardDTO["status"], string> = {
  COMPLETED: "bg-live",
  ONGOING: "bg-signal",
  IN_PROGRESS: "bg-beta",
  CONCEPT: "bg-soon",
};

export function ProjectStatus({ status, className }: { status: ProjectCardDTO["status"]; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.9375rem] font-medium text-fg-2", className)}>
      <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", DOT[status])} />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

/** A case study: cover, title, client, date and services. */
export function ProjectCard({ project, sizes, priority }: { project: ProjectCardDTO; sizes?: string; priority?: boolean }) {
  const meta = [project.client, project.date ? formatDate(project.date.date, project.date.precision, "short") : null].filter(Boolean).join(", ");
  return (
    <Poster
      href={`/projects/${project.slug}`}
      linkLabel={`Read about ${project.title}`}
      cover={project.cover}
      color={project.accentColor}
      sizes={sizes ?? "(min-width: 1024px) 50vw, 92vw"}
      priority={priority}
    >
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4">
        {meta ? <p className="text-[0.9375rem] text-fg-3">{meta}</p> : null}
        <ProjectStatus status={project.status} />
      </div>
      <h3 className="text-h3 mt-1.5">{project.title}</h3>
      <p className="mt-2 max-w-xl text-fg-2">{project.summary}</p>
      {project.services.length > 0 ? <p className="mt-3 text-[0.9375rem] text-fg-3">{project.services.join(", ")}</p> : null}
    </Poster>
  );
}
