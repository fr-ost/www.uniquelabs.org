import { TextLink } from "@/components/ui/button";
import { Headline, SectionHeader } from "@/components/ui/section";
import type { DepartmentDTO } from "@/lib/content/types";
import { pluralize } from "@/lib/utils";

/** "How we're organised": the company's departments/units from src/content/team.ts. */
export function StructureSection({ departments, intro }: { departments: DepartmentDTO[]; intro: string | null }) {
  if (departments.length === 0) return null;
  return (
    <section id="structure" className="container-site py-section" aria-labelledby="structure-title">
      <SectionHeader id="structure-title" title={<Headline text="How we're organised." />} description={intro} />
      <ul className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
        {departments.map((department, i) => (
          <li key={department.slug} className="ruled pt-6" style={{ "--turn": i % 3 } as React.CSSProperties}>
            <h3 className="text-h3">{department.name}</h3>
            {department.description ? <p className="mt-3 text-fg-2">{department.description}</p> : null}
            {department.focus.length > 0 ? <p className="mt-3 text-[0.9375rem] text-fg-3">{department.focus.join(", ")}</p> : null}
            {department.lead ? (
              <p className="mt-4">
                Led by{" "}
                {department.lead.hasProfilePage ? (
                  <TextLink href={`/team/${department.lead.slug}`}>{department.lead.name}</TextLink>
                ) : (
                  department.lead.name
                )}
                {department.memberCount > 0 ? `, ${pluralize(department.memberCount, "person", "people")}` : null}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
