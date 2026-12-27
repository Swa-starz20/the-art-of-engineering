import type { CSSProperties } from 'react';
import type { Project } from '../lib/content';

export function ExhibitVisual({ project, loading = 'lazy' }: { project: Project; loading?: 'eager' | 'lazy' }) {
  return (
    // Images are local, pre-sized exhibition assets.
    // eslint-disable-next-line @next/next/no-img-element
    <img className="exhibit-visual" style={{ '--exhibit': project.color } as CSSProperties}
      src={project.image || '/exhibits/' + project.id + '.webp'}
      alt={project.image ? project.name + ' application screenshot' : 'Concept diagram for ' + project.name}
      width="768" height="480" loading={loading} />
  );
}
