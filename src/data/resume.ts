import projectData from './projects.json';
import experienceData from './experience.json';
import { selectFeatured } from './selection';
import { projectsSchema, experiencesSchema } from './schema';

// Build-time validation: invalid content stops the static build.
export const projects = projectsSchema.parse(projectData);
export const experiences = experiencesSchema.parse(experienceData);

export const featuredProjects = selectFeatured(projects);
