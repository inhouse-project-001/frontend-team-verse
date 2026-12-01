/**
 * Domain entities – one-to-one with the ERD.
 * NOTE: `JoinRequest.message` is NOT in the original ERD. It was added with the
 * product owner's approval so a requester can explain why they want to join.
 */
export type Role = 'member' | 'admin';
export type UserStatus = 'active' | 'inactive';
export type TeamStatus = 'active' | 'archived';
export type DepartmentType = 'division' | 'department';
export type JoinRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type ModuleType = 'video' | 'article' | 'doc' | 'course';
/** The viewer's relationship to a team. */
export type MembershipState = 'none' | 'pending' | 'member' | 'lead';

export interface Designation {
  id: number;
  title: string;
  jobFamily: string;
  level: string; // L1 … L8
  description: string;
  deletedAt: string | null;
}
export interface Department {
  id: number;
  code: string;
  name: string;
  type: DepartmentType;
  parentId: number | null;
  headId: number | null;
  status: 'active' | 'inactive';
  deletedAt: string | null;
}
export interface User {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  managerId: number | null;
  departmentId: number;
  designationId: number;
  aboutMe: string;
  skills: string; // comma separated text, as in the ERD
  role: Role;
  status: UserStatus;
  avatarUrl: string | null;
  deletedAt: string | null;
  createdAt: string;
}
export interface Team {
  id: number;
  name: string;
  description: string;
  domain: string;
  leadId: number;
  status: TeamStatus;
  deletedAt: string | null;
  createdAt: string;
}
export interface TeamMembership {
  id: number;
  userId: number;
  teamId: number;
  joinedAt: string;
  deletedAt: string | null;
}
export interface JoinRequest {
  id: number;
  userId: number;
  teamId: number;
  status: JoinRequestStatus;
  message: string;
  decidedBy: number | null;
  decidedAt: string | null;
  reason: string | null;
  createdAt: string;
}
export interface LearningModule {
  id: number;
  teamId: number;
  title: string;
  description: string;
  type: ModuleType;
  url: string;
  position: number;
  createdBy: number;
  deletedAt: string | null;
  createdAt: string;
}
