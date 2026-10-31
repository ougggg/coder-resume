import { z } from 'zod';

const text = z.string().trim().min(1);
const id = text.regex(/^[a-z][a-z0-9-]*$/);
const period = text.regex(/^\d{4}\.(0[1-9]|1[0-2]) - (\d{4}\.(0[1-9]|1[0-2])|至今)$/)
  .refine(value => { const [start, end] = value.split(' - '); return end === '至今' || start <= end; }, '结束时间不能早于开始时间');
const detail = z.object({ label: text.optional(), text }).strict();

export const projectSchema = z.object({
  id, type: text, number: text.regex(/^\d{2,}$/), title: text, period,
  featured: z.boolean().default(false),
  outcome: z.object({ value: text, unit: text, label: text, note: text }).strict(),
  description: text,
  technologies: z.array(text).min(1),
  details: z.array(detail).min(1),
}).strict();

export const experienceSchema = z.object({
  id, period, role: text, company: text, description: text.optional(),
  details: z.array(detail).min(1),
}).strict();

const uniqueIds = (items: { id: string }[]) => new Set(items.map(item => item.id)).size === items.length;
export const projectsSchema = z.array(projectSchema).min(1).refine(uniqueIds, '项目 ID 不可重复');
export const experiencesSchema = z.array(experienceSchema).min(1).refine(uniqueIds, '经历 ID 不可重复');
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;
