import projectData from './projects.json';
import experienceData from './experience.json';
import { projectsSchema, experiencesSchema } from './schema';

// Build-time validation: invalid content stops the static build.
export const projects = projectsSchema.parse(projectData);
export const experiences = experiencesSchema.parse(experienceData);
