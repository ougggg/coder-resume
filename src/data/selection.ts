import type { Project } from './schema';

export const FEATURED_LIMIT = 3;

// Array order is editorial order; no project names or IDs are baked into the view.
export function selectFeatured(items: Project[]): Project[] {
  const selected = items.filter(item => item.featured);
  return (selected.length ? selected : items).slice(0, FEATURED_LIMIT);
}

export function projectTechnologies(project: Project): string[] {
  return [...new Set(project.technologies)];
}
