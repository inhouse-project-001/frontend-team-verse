import { z } from 'zod';
import { splitSkills } from '@/utils/format';

export const ABOUT_MAX = 600;

export const profileSchema = z.object({
  aboutMe: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters.')
    .max(ABOUT_MAX, `Keep it under ${ABOUT_MAX} characters.`),
  skills: z
    .string()
    .refine((v) => splitSkills(v).length <= 20, 'Add at most 20 skills.')
    .refine((v) => splitSkills(v).every((s) => s.length <= 30), 'Each skill must be 30 characters or fewer.'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
