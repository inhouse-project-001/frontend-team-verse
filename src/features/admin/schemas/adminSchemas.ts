import { z } from 'zod';

const pick = (msg: string) => z.coerce.number({ invalid_type_error: msg }).int(msg).positive(msg);
const optionalId = z.preprocess((v) => (v === '' || v === undefined || v === null ? null : Number(v)), z.number().int().positive().nullable());

export const createTeamSchema = z.object({
  name: z.string().trim().min(3, 'Name needs at least 3 characters.').max(80, 'Name is too long.'),
  domain: z.string().trim().min(2, 'Domain is required.').max(40),
  description: z.string().trim().max(400, 'Keep it under 400 characters.'),
  leadId: pick('Choose an active user as lead.'),
});
export type CreateTeamValues = z.infer<typeof createTeamSchema>;

export const changeLeadSchema = z.object({ teamId: pick('Choose a team.'), leadId: pick('Choose the new lead.') });
export type ChangeLeadValues = z.infer<typeof changeLeadSchema>;

export const deleteUserSchema = z.object({ userId: pick('Choose a user.') });
export type DeleteUserValues = z.infer<typeof deleteUserSchema>;

export const rejectSchema = z.object({ reason: z.string().trim().min(3, 'Add a short reason (min. 3 characters).').max(300, 'Keep it under 300 characters.') });
export type RejectValues = z.infer<typeof rejectSchema>;

export const userSchema = z.object({
  employeeId: z.string().trim().min(3, 'Employee ID is required.'),
  name: z.string().trim().min(2, 'Enter the full name.'),
  email: z.string().trim().email('Enter a valid email.'),
  departmentId: pick('Choose a department.'),
  designationId: pick('Choose a designation.'),
  managerId: optionalId,
  role: z.enum(['member', 'admin']),
});
export type UserValues = z.infer<typeof userSchema>;

export const departmentSchema = z.object({
  code: z.string().trim().min(2, 'Code is required.').max(12),
  name: z.string().trim().min(2, 'Name is required.'),
  type: z.enum(['division', 'department']),
  parentId: optionalId,
});
export type DepartmentValues = z.infer<typeof departmentSchema>;

export const designationSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.'),
  jobFamily: z.string().trim().min(2, 'Job family is required.'),
  level: z.string().regex(/^L[1-8]$/, 'Choose a level L1 … L8.'),
  description: z.string().trim().max(300),
});
export type DesignationValues = z.infer<typeof designationSchema>;
