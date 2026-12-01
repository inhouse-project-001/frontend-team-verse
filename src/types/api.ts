import type {
  DepartmentType,
  JoinRequestStatus,
  MembershipState,
  ModuleType,
  Role,
  TeamStatus,
  UserStatus,
} from './domain';

/** Standard error body. TODO(BACKEND): align with the FastAPI error schema. */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, string>;
}

/* ---------- people ---------- */
export interface PersonSummary {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  designationTitle: string;
  level: string;
  jobFamily: string;
  departmentId: number;
  departmentName: string;
  managerId: number | null;
  status: UserStatus;
  role: Role;
  skills: string[];
}
export interface TeamRef {
  id: number;
  name: string;
  isLead: boolean;
}
export interface UserProfile extends PersonSummary {
  aboutMe: string;
  skillsText: string;
  departmentPath: string[];
  manager: PersonSummary | null;
  teams: TeamRef[];
  completeness: { percent: number; checklist: { label: string; done: boolean }[] };
  isSelf: boolean;
}

/* ---------- hierarchy ---------- */
export interface DepartmentNodeDto {
  id: number;
  code: string;
  name: string;
  type: DepartmentType;
  parentId: number | null;
  status: 'active' | 'inactive';
  head: PersonSummary | null;
  headcount: number;
}

/* ---------- teams ---------- */
export interface TeamSummary {
  id: number;
  name: string;
  description: string;
  domain: string;
  status: TeamStatus;
  memberCount: number;
  moduleCount: number;
  createdAt: string;
  lead: PersonSummary | null;
  viewerState: MembershipState;
  pendingRequestId: number | null;
  previewMembers: PersonSummary[];
}
export interface ModuleView {
  id: number;
  teamId: number;
  title: string;
  description: string;
  type: ModuleType;
  url: string;
  position: number;
}
export interface TeamMember extends PersonSummary {
  joinedAt: string;
  otherTeams: string[];
}
export interface TeamDetail {
  team: TeamSummary;
  lead: PersonSummary | null;
  leadBio: string;
  members: TeamMember[];
  modules: ModuleView[];
  viewer: { state: MembershipState; pendingRequestId: number | null; canManageModules: boolean };
}

/* ---------- join requests ---------- */
export interface JoinRequestView {
  id: number;
  status: JoinRequestStatus;
  message: string;
  reason: string | null;
  createdAt: string;
  decidedAt: string | null;
  decidedByName: string | null;
  user: PersonSummary;
  team: { id: number; name: string; status: TeamStatus };
}

/* ---------- dashboards ---------- */
export interface DashboardData {
  stats: { myTeams: number; newModules: number; pendingRequests: number; completeness: number };
  teamSizes: { teamId: number; name: string; members: number }[];
  profileStrength: { percent: number; checklist: { label: string; done: boolean }[]; skills: string[] };
  myTeams: (TeamSummary & { joinedAt: string; isLead: boolean })[];
  reportingLine: PersonSummary[]; // top → … → viewer
  myRequests: JoinRequestView[];
}
export interface AdminDashboardData {
  stats: {
    pendingRequests: number;
    activeTeams: number;
    archivedTeams: number;
    activeUsers: number;
    inactiveUsers: number;
    learningModules: number;
    modulesAddedThisMonth: number;
    oldestPendingAt: string | null;
  };
  pendingRequests: JoinRequestView[];
  requestsByStatus: Record<JoinRequestStatus, number>;
}

/* ---------- notifications ---------- */
export interface NotificationItem {
  id: string;
  kind: 'request-approved' | 'request-rejected' | 'request-pending';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link: string;
}

/* ---------- auth ---------- */
export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  designationTitle: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}
export interface LoginResponse {
  user: SessionUser;
  /** TODO(BACKEND): null when the backend uses httpOnly cookies. */
  accessToken: string | null;
}

/* ---------- master data ---------- */
export interface MasterUserRow extends PersonSummary {
  managerName: string | null;
}
export interface MasterDepartmentRow {
  id: number;
  code: string;
  name: string;
  type: DepartmentType;
  parentId: number | null;
  parentName: string | null;
  headName: string | null;
  status: 'active' | 'inactive';
}
export interface MasterDesignationRow {
  id: number;
  title: string;
  jobFamily: string;
  level: string;
  description: string;
}
