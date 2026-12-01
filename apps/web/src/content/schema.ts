import { z } from 'zod';

const MAX_PROJECTS = 6;

// owner/name, where neither part is only dots ("../x" would escape /repos/ in a URL).
export const repoNameSchema = z
  .string()
  .regex(
    /^(?!\.+\/)[\w.-]+\/(?!\.+$)[\w.-]+$/,
    'Must have the form owner/name',
  );

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Must have the form YYYY-MM');

const image = z.object({
  src: z.string().min(1),
  alt: z.string().trim().min(1, 'Alt text is required'),
});

export const profileSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  about: z.string().min(1),
  photo: image.optional(),
  email: z.email(),
  linkedinUrl: z.url().optional(),
  githubUrl: z.url(),
  cvPdfPath: z.string().min(1),
});

export const timelineEntrySchema = z
  .object({
    kind: z.enum(['work', 'education']),
    title: z.string().min(1),
    organization: z.string().min(1),
    start: yearMonth,
    end: yearMonth.optional(),
    description: z.string().min(1).optional(),
  })
  .refine((entry) => entry.end === undefined || entry.end >= entry.start, {
    message: 'end must not be before start',
    path: ['end'],
  });

export const skillGroupSchema = z.object({
  name: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});

export const projectSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    tech: z.array(z.string().min(1)).min(1),
    repo: repoNameSchema.optional(),
    demoUrl: z.url().optional(),
    screenshot: image.optional(),
    featured: z.boolean().optional(),
  })
  .refine(
    (project) => project.repo !== undefined || project.screenshot !== undefined,
    {
      message: 'A project without repo must have a screenshot',
      path: ['screenshot'],
    },
  );

export const contentSchema = z.object({
  profile: profileSchema,
  timeline: z.array(timelineEntrySchema),
  skills: z.array(skillGroupSchema),
  projects: z
    .array(projectSchema)
    .min(1)
    .max(MAX_PROJECTS)
    .refine(
      (projects) => projects.filter((project) => project.featured).length <= 1,
      { message: 'At most one project may be featured' },
    ),
});

export type Profile = z.infer<typeof profileSchema>;
export type TimelineEntry = z.infer<typeof timelineEntrySchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Content = z.infer<typeof contentSchema>;
