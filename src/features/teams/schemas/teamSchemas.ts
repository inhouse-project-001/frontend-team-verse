import { z } from 'zod';

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 300;

export const joinRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, `Please add at least ${MESSAGE_MIN} characters so the admin has context.`)
    .max(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} characters.`),
});
export type JoinRequestFormValues = z.infer<typeof joinRequestSchema>;

export const moduleSchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters.').max(120, 'Title is too long.'),
  description: z.string().trim().max(300, 'Keep the description under 300 characters.'),
  type: z.enum(['video', 'article', 'doc', 'course'], { errorMap: () => ({ message: 'Choose a type.' }) }),
  url: z.string().trim().regex(/^https?:\/\/\S+$/i, 'Enter a valid http(s) link.'),
});
export type ModuleFormValues = z.infer<typeof moduleSchema>;
