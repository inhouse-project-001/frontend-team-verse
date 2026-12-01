/**
 * MOCK DATA – development only.
 * Shapes follow the ERD so the same UI works with real FastAPI responses.
 * Nothing in src/components or src/features imports this file.
 */
import type {
  Department,
  Designation,
  JoinRequest,
  LearningModule,
  Team,
  TeamMembership,
  User,
} from '@/types/domain';

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const hoursAgo = (n: number) => new Date(Date.now() - n * 3_600_000).toISOString();

/** Password accepted for every mock account. */
export const MOCK_PASSWORD = 'Password@123';

const des = (id: number, title: string, jobFamily: string, level: string): Designation => ({
  id,
  title,
  jobFamily,
  level,
  description: `${title} – ${jobFamily} career track`,
  deletedAt: null,
});

export const seedDesignations: Designation[] = [
  des(1, 'VP Engineering', 'Engineering', 'L8'),
  des(2, 'Engineering Manager', 'Engineering', 'L6'),
  des(3, 'Senior Software Engineer', 'Engineering', 'L5'),
  des(4, 'Software Engineer', 'Engineering', 'L4'),
  des(5, 'QA Engineer', 'Quality', 'L3'),
  des(6, 'Head of Design', 'Design', 'L7'),
  des(7, 'Product Designer', 'Design', 'L4'),
  des(8, 'UX Researcher', 'Design', 'L4'),
  des(9, 'Data Lead', 'Data', 'L6'),
  des(10, 'Data Analyst', 'Data', 'L3'),
  des(11, 'Data Engineer', 'Data', 'L4'),
  des(12, 'HR Admin', 'People', 'L5'),
  des(13, 'Cloud Architect', 'Infrastructure', 'L6'),
  des(14, 'DevOps Engineer', 'Infrastructure', 'L4'),
  des(15, 'Site Reliability Engineer', 'Infrastructure', 'L4'),
  des(16, 'Cloud Engineer', 'Infrastructure', 'L4'),
  des(17, 'Security Engineer', 'Infrastructure', 'L5'),
  des(18, 'FinOps Analyst', 'Infrastructure', 'L3'),
  des(19, 'Network Engineer', 'Infrastructure', 'L4'),
];

const dep = (
  id: number,
  code: string,
  name: string,
  type: Department['type'],
  parentId: number | null,
  headId: number | null,
): Department => ({ id, code, name, type, parentId, headId, status: 'active', deletedAt: null });

export const seedDepartments: Department[] = [
  dep(1, 'ENG', 'Engineering Division', 'division', null, 1),
  dep(2, 'PLAT', 'Platform Engineering', 'department', 1, 2),
  dep(3, 'DATA', 'Data Department', 'department', 1, 9),
  dep(4, 'QA', 'QA Automation', 'department', 1, 5),
  dep(5, 'DPD', 'Design & Product Division', 'division', null, 6),
  dep(6, 'DSYS', 'Design Systems', 'department', 5, 7),
  dep(7, 'UXR', 'UX Research', 'department', 5, 8),
  dep(8, 'CLOUD', 'Cloud Infrastructure', 'department', 1, 13),
  dep(9, 'ANLY', 'Analytics', 'department', 3, 10),
];

const usr = (
  id: number,
  empNo: number,
  name: string,
  managerId: number | null,
  departmentId: number,
  designationId: number,
  skills: string,
  aboutMe: string,
  extra: Partial<User> = {},
): User => ({
  id,
  employeeId: `EMP-${empNo}`,
  name,
  email: `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, '.')}@company.com`,
  managerId,
  departmentId,
  designationId,
  aboutMe,
  skills,
  role: 'member',
  status: 'active',
  avatarUrl: null,
  deletedAt: null,
  createdAt: daysAgo(900 - id * 11),
  ...extra,
});

export const seedUsers: User[] = [
  usr(1, 20001, 'Aarav Mehta', null, 1, 1, 'Leadership, Strategy, Architecture, Hiring', 'I lead engineering and care deeply about building a culture where people grow.'),
  usr(2, 20102, 'Priya Nair', 1, 2, 2, 'Leadership, Go, System design, Coaching', 'Engineering manager for the Platform team. I mentor engineers and keep the roadmap honest.'),
  usr(3, 20418, 'Meera Iyer', 2, 2, 4, 'React, TypeScript, GraphQL, Mentoring, Accessibility, Node.js, Testing Library, Design systems', 'I’m a frontend-leaning engineer on the Platform team, building the internal tools other teams use every day. I care about accessible interfaces, readable code and helping new joiners ramp up quickly. Outside work: trail running, filter coffee and board games.'),
  usr(4, 20255, 'Dev Patel', 2, 2, 3, 'React, Node.js, AWS, Performance', 'Senior engineer who enjoys untangling slow pages and flaky builds.'),
  usr(5, 20311, 'Kabir Singh', 2, 4, 5, 'Cypress, Playwright, CI/CD, API testing', 'QA engineer building the automation safety net for every release.'),
  usr(6, 20044, 'Rohan Kapoor', 1, 5, 6, 'Design leadership, Branding, Product strategy', 'Head of Design – I believe good design is mostly good listening.'),
  usr(7, 20520, 'Isha Verma', 6, 6, 7, 'Figma, Design tokens, Illustration, Accessibility', 'Product designer maintaining the icon set and design tokens.'),
  usr(8, 20533, 'Neil D’Souza', 6, 7, 8, 'User interviews, Surveys, Synthesis, Prototyping', 'UX researcher who loves a good “why”.'),
  usr(9, 20088, 'Sana Qureshi', 1, 3, 9, 'SQL, dbt, Leadership, Data modelling', 'Data lead – pipelines, warehouses and the metrics everyone trusts.'),
  usr(10, 20610, 'Tara Bose', 9, 9, 10, 'SQL, Tableau, Statistics, Storytelling', 'Data analyst turning questions into dashboards.'),
  usr(11, 20577, 'Vikram Rao', 9, 3, 11, 'Python, Airflow, Spark, Kafka', 'Data engineer on the streaming pipelines.'),
  usr(12, 20019, 'Neha Sharma', 1, 1, 12, 'HR operations, Onboarding, Policy', 'HR admin – I keep people data accurate and teams moving.', { role: 'admin' }),
  usr(13, 20061, 'Arjun Menon', 1, 8, 13, 'AWS, Terraform, Kubernetes, Cloud architecture', 'Designs the multi-cloud foundations the company runs on. Runs a monthly “break it on purpose” game day.'),
  usr(14, 20702, 'Rahul Desai', 13, 8, 14, 'AWS, Terraform, Kubernetes, Linux', 'DevOps engineer automating everything that can be automated.'),
  usr(15, 20718, 'Ananya Gupta', 13, 8, 15, 'Observability, Go, SLOs, Incident response', 'SRE who loves a good post-mortem.'),
  usr(16, 20725, 'Farhan Ali', 13, 8, 16, 'Azure, Networking, Bicep', 'Cloud engineer focused on Azure landing zones.'),
  usr(17, 20733, 'Lakshmi Rao', 13, 8, 17, 'IAM, Zero Trust, Audit, Threat modelling', 'Security engineer keeping the guard-rails sensible.'),
  usr(18, 20741, 'Sameer Joshi', 13, 8, 14, 'Docker, CI/CD, Linux, Bash', 'Platform-minded DevOps engineer.'),
  usr(19, 20756, 'Nisha Kulkarni', 13, 8, 18, 'Cost models, SQL, Dashboards', 'FinOps analyst making cloud bills boring.'),
  usr(20, 20769, 'Omar Sheikh', 13, 8, 19, 'BGP, VPC, DNS, Firewalls', 'Network engineer.'),
  usr(21, 20772, 'Pooja Hegde', 13, 8, 16, 'GCP, Python, IaC, Mobile backends', 'Cloud engineer bridging mobile and cloud.'),
  usr(22, 20790, 'Karan Malhotra', 1, 1, 4, 'Java, Spring', 'On extended leave.', { status: 'inactive' }),
];

const team = (
  id: number,
  name: string,
  domain: string,
  leadId: number,
  description: string,
  status: Team['status'] = 'active',
): Team => ({ id, name, domain, leadId, description, status, deletedAt: null, createdAt: daysAgo(1200 - id * 90) });

export const seedTeams: Team[] = [
  team(1, 'Platform Engineering', 'Platform', 2, 'Builds the internal tools and infrastructure every product team relies on.'),
  team(2, 'Frontend Guild', 'Frontend', 4, 'A community of practice for UI engineers – patterns, reviews and shared components.'),
  team(3, 'Incident Response', 'Reliability', 15, 'On-call rota, runbooks and blameless post-mortems.'),
  team(4, 'Cloud Infrastructure', 'Infrastructure', 13, 'Runs the cloud platforms every product team deploys to — networks, clusters, cost controls and the guard-rails that keep releases boring.'),
  team(5, 'Data Platform', 'Data', 9, 'Pipelines, warehouses and the metrics everyone trusts.'),
  team(6, 'Design Systems', 'Design', 7, 'Tokens, components and documentation for every product.'),
  team(7, 'Mobile Apps', 'Mobile', 18, 'Ships the iOS and Android apps used by 40,000 field staff.'),
  team(8, 'QA Automation', 'Quality', 5, 'Test frameworks and release gates for all squads.'),
  team(9, 'Legacy Tools', 'Platform', 2, 'Retired internal tooling – kept for reference.', 'archived'),
];

const membersByTeam: Record<number, number[]> = {
  1: [2, 3, 4, 18, 14, 5, 10, 11],
  2: [4, 3, 7, 8, 21, 10],
  3: [15, 3, 14, 5, 17, 16],
  4: [13, 14, 15, 16, 17, 18, 19, 20, 21],
  5: [9, 10, 11, 19],
  6: [7, 8, 6],
  7: [18, 21, 4],
  8: [5, 4],
  9: [2],
};
export const seedMemberships: TeamMembership[] = Object.entries(membersByTeam).flatMap(
  ([teamId, userIds]) =>
    userIds.map((userId, i) => ({
      id: Number(teamId) * 100 + i,
      userId,
      teamId: Number(teamId),
      joinedAt: daysAgo(30 + Number(teamId) * 40 + i * 25),
      deletedAt: null,
    })),
);

const jr = (
  id: number,
  userId: number,
  teamId: number,
  status: JoinRequest['status'],
  message: string,
  createdAt: string,
  extra: Partial<JoinRequest> = {},
): JoinRequest => ({ id, userId, teamId, status, message, decidedBy: null, decidedAt: null, reason: null, createdAt, ...extra });

export const seedJoinRequests: JoinRequest[] = [
  jr(1, 3, 5, 'pending', 'I’d like to help with the dashboards the platform team depends on.', hoursAgo(2)),
  jr(2, 3, 1, 'approved', 'I’ve been contributing to the platform tools already.', daysAgo(300), { decidedBy: 12, decidedAt: daysAgo(299) }),
  jr(3, 3, 6, 'rejected', 'I maintain a few shared components and would love to help.', daysAgo(40), { decidedBy: 12, decidedAt: daysAgo(38), reason: 'Team is at capacity this quarter.' }),
  jr(4, 3, 7, 'cancelled', 'Interested in mobile accessibility.', daysAgo(80)),
  jr(5, 5, 5, 'pending', 'I’ve been supporting the pipelines on the side and would love to contribute full-time.', hoursAgo(2)),
  jr(6, 10, 4, 'pending', 'Moving towards cloud cost analytics – keen to help with the FinOps dashboards.', hoursAgo(5)),
  jr(7, 7, 7, 'pending', 'I maintain the icon set and want the mobile apps to use it too.', daysAgo(1)),
  jr(8, 8, 2, 'pending', 'Research for the internal tools overlaps a lot with the guild’s roadmap.', daysAgo(2)),
];

const mod = (
  id: number,
  teamId: number,
  position: number,
  type: LearningModule['type'],
  title: string,
  description: string,
  createdAt = daysAgo(60),
): LearningModule => ({ id, teamId, position, type, title, description, url: `https://learn.company.com/${teamId}/${id}`, createdBy: 0, deletedAt: null, createdAt });

export const seedModules: LearningModule[] = [
  mod(1, 4, 1, 'video', 'Terraform in 30 minutes', 'From zero to a reviewed pull request with our module registry.'),
  mod(2, 4, 2, 'article', 'Designing for zero downtime', 'Blue-green, canaries and the rollback rules we follow.'),
  mod(3, 4, 3, 'doc', 'Cost-tagging standards', 'The tags every resource needs so FinOps can do its job.'),
  mod(4, 4, 4, 'course', 'Cloud certification prep', 'Eight guided lessons for the practitioner exam.'),
  mod(5, 1, 1, 'doc', 'Platform onboarding checklist', 'Everything to do in your first two weeks.', daysAgo(3)),
  mod(6, 1, 2, 'video', 'How our CI pipeline works', 'A walkthrough of stages, caching and flaky-test policy.', daysAgo(2)),
  mod(7, 1, 3, 'article', 'Writing a good design doc', 'Template and examples from past projects.'),
  mod(8, 2, 1, 'course', 'Accessible UI patterns', 'Keyboard, focus and screen-reader fundamentals.'),
  mod(9, 2, 2, 'article', 'State management decision guide', 'When to reach for Redux, context or server state.'),
  mod(10, 5, 1, 'doc', 'Metric definitions', 'The source of truth for company KPIs.'),
  mod(11, 5, 2, 'video', 'dbt best practices', 'Model layering and testing conventions.'),
  mod(12, 3, 1, 'doc', 'On-call handbook', 'Escalation paths, runbooks and the checklist for your first on-call week.'),
  mod(13, 6, 1, 'article', 'Design token reference', 'Naming, aliasing and usage rules.'),
  mod(14, 8, 1, 'video', 'Playwright for beginners', 'Writing stable end-to-end tests.'),
];
