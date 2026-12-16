# BrightPath — Employee Onboarding Hub

## Product requirements and implementation record

**Project:** MangoApps Associate Product Manager — AI Builder Assessment

**Scenario:** Employee Onboarding Hub

**Version:** Assessment snapshot with dashboard and assignment refinements

**Primary customer:** Sarah, HR Manager, BrightPath Technologies (approximately 150 employees)

This document preserves the product brief supplied for V1 and records the implementation decisions and known state. Requirements describe the intended product; their presence here is not a claim that every acceptance scenario has been independently verified.

## Context and problem

BrightPath coordinates onboarding across emails, shared documents, spreadsheets, and messages. HR lacks centralized visibility into progress and risks; managers need a consistent way to maintain their department's requirements; employees receive fragmented information and can feel overwhelmed. Requirements are difficult to reuse and it is hard to distinguish what is complete, outstanding, or upcoming.

The goal is a centralized onboarding platform in which HR and department managers maintain reusable requirements, HR explicitly assigns them to new employees, employees have a clear prioritized experience, and managers see synchronized progress. The assessment has a three-hour development constraint: prioritize a reliable end-to-end workflow over breadth and excessive visual polish. Build V1 first, then review screens iteratively. Do not expand scope without discussion.

## People and goals

- **Sarah, HR manager:** See onboarding across the company, identify employees needing attention, maintain company-wide checklists, view department checklists, assign plans, and monitor individuals.
- **David, Engineering manager:** See Engineering onboarding, maintain standard department requirements, create and publish additional checklists for HR, and monitor his team.
- **Emily Chen, new Software Engineer:** Know what to do before and after joining, identify the next priority, find instructions and resources, complete tasks, and track progress without being overwhelmed.

## Core workflow

1. HR maintains reusable company-wide checklists; department managers independently maintain department checklists.
2. Department managers publish ready checklists, making them available to HR without a separate sharing or approval workflow.
3. HR enters employee information, selects the department, reviews relevant published company and department checklists, and explicitly assigns selected requirements.
4. The employee receives one personalized plan, opens tasks, reviews instructions and resources, and explicitly completes them.
5. HR and the appropriate department manager continuously monitor the same progress. Completing every required task automatically completes onboarding; reopening a task recalculates progress and status.

## Information architecture and role scope

One application simulates role changes through a visible role switcher; authentication is outside V1.

- **HR:** Dashboard (default), Checklist Library; supporting assignment, employee progress, checklist detail, and editor views.
- **Department manager:** Dashboard (default), Checklist Library; supporting employee progress, checklist detail, and editor views. David is scoped to Engineering employees and Engineering checklists, but may see all assigned task categories for those employees. He cannot edit company requirements or assign plans.
- **Employee:** My Onboarding (default) and Task Detail. Employee views show the selected employee's plan.

Do not add navigation for departments, reports, settings, employee directories, or approvals.

## HR experience

### Dashboard

Show page title and description, Assign Onboarding action, summary metrics (Total New Hires, Not Started, In Progress, Completed), search by name, department and status filters, and an employee table. Metrics derive from actual state. Each row shows name, job title, department, start date, progress bar and percentage, status, and a detail action. Identify overdue tasks as an attention indicator rather than a separate onboarding lifecycle status.

### Checklist Library

Use a compact table with one coherent row per checklist. HR sees company and department checklists; can create, edit, and publish company-wide checklists; and can view but not edit department-owned checklists. Display name, category or department, owner, task count, status, last update, and a direct action, with search and filters. Company and department ownership should be clear.

### Assign onboarding

Require employee name, job title, department, start date, and a reporting manager derived from department or selected from mock data. After department selection, show company-wide and relevant department checklists, distinguish categories, show name, task count and readiness, and let HR choose published checklists. Show selected task count and require explicit assignment. Drafts and empty plans cannot be assigned. If a department has no published checklist, warn and permit company-only assignment after acknowledgment. Show confirmation and return to dashboard or employee detail.

### Employee progress detail

Show employee, title, department, manager, start date, overall status and progress, completed and remaining tasks, and overdue/upcoming requirements. Group tasks by original company-wide or department-specific checklist, preserving template name and ownership. Monitoring does not require HR approval.

## Department manager experience

Reuse management components with Engineering-scoped data. David's dashboard displays scoped metrics and employee progress, name search, and status filters; it has no department filter or Assign Onboarding action. David's library contains only Engineering checklists, including a prepopulated standard checklist and an additional draft. He may create, edit, save drafts, and publish Engineering requirements. Publication automatically makes a checklist available to HR; no messaging, sharing, or approval workflow is required.

## Shared checklist editor

A reusable editor captures checklist name, description, role-constrained category and department, owner, and status. Each task has a title, instructions, milestone (Before Day 1, Day 1, First Week, First Month), due-date offset from start date, priority (High, Normal, Low), and optional resource link. Support adding, editing, and removing tasks, saving drafts, and publishing. Publishing validates required task information. Avoid drag-and-drop, rich text, conditional rules, and automation.

Both Draft and Ready remain editable by authorized owners. Ready is green with the explanation “Published and available for assignment.” Draft is neutral gray with “Not yet published or available for assignment.” The informational status indicator supports hover and keyboard focus, and a practical tap interaction; status changes through the editor.

## Employee experience

### My Onboarding

Show a compact profile (name, title, department, manager, start date), progress percentage and bar, total/completed/remaining tasks, a prominent Up Next task, and a checklist grouped by milestone. Prioritize incomplete tasks by overdue, upcoming due date, priority, then milestone. Task rows show title, completion, due date, relevant priority, category, and detail action. Completed tasks remain accessible and visually distinct. Date of birth is excluded from V1.

### Task Detail

Show title, instructions, category, due date, priority, status, resource links, back navigation, and an explicit completion action. Opening a task or resource does not complete it. Completion returns to My Onboarding, updates progress and the recommendation, and synchronizes management views. Completed tasks can be reopened. Display a clear completion state when all required tasks are done.

## Data and business rules

Use a shared source of truth across role experiences, with users, departments, employees, checklist templates and task definitions, onboarding plans, and assigned tasks. A template carries category, department where applicable, owner, draft/ready status, timestamps, and tasks. Assigned tasks carry original checklist identity, name and category, title, instructions, milestone, due date, priority, optional resource, completion state and timestamp.

**Snapshot rule:** Assigning a checklist copies its task definitions into an independent employee plan. Later template edits do not retroactively alter assigned tasks. When creating a new plan, each due date is calculated from the start date and task offset; dates before the assignment date are adjusted to the assignment date. Tasks due on the assignment date are not overdue. Existing plans keep their original deadlines and overdue status, while incomplete tasks in new plans become overdue after their due dates pass.

- Checklist lifecycle: Draft → Ready. Drafts cannot be assigned; Ready checklists can.
- Onboarding lifecycle: Not Started when no tasks have been completed; In Progress when some but not all are complete; Completed when all required tasks are complete. If task-level in-progress is omitted, completed task count drives status.
- Progress = completed required tasks ÷ total required tasks × 100. All views use the same calculation; reopening recalculates status.
- A task is overdue when its due date has passed and it remains incomplete. Overdue is an indicator, not a mutually exclusive status.
- HR has company-wide visibility, company checklist editing, department checklist viewing, assignment, and monitoring. Department managers have own-department visibility and checklist editing/publication. Employees see and complete their own assigned tasks. These are simulated permissions, not production security.

## Design direction

Use a clean, professional B2B SaaS system with clear hierarchy, consistent navigation, accessible typography and contrast, compact administrative tables, predictable interactions, clear status indicators, useful empty states, and minimal cognitive load. Administrative pages follow header/action → search and filters → table → row actions. Employee pages follow welcome/profile → progress → Up Next → checklist. Reuse components and support desktop first with reasonable responsive behavior. Avoid excess decoration, gradients, unnecessary animation, oversized cards, and dashboard charts. Visual polish is open to iteration after V1 works.

## Technical requirements and scope

The brief suggested React, TypeScript, Vite, lightweight styling, and Lucide as defaults, not mandates. Required behavior: shared application state, local persistence, realistic mock data, role switching, reusable UI, working forms and validation, search and filters, checklist editing/publication, assignment, task completion/reopening, synchronized progress, and a demo reset. No real backend, database, login, or external integration.

**P0:** Three experiences; role switcher; both dashboards; shared library and editor; create/edit/publish and status tooltips; HR assignment; employee progress detail; employee checklist and task detail; completion/reopening; synchronized progress and automatic completion; basic validation and edge cases; persistence.

**P1 if time permits:** More filtering/sorting, empty states, overdue detail, responsiveness, and visual polish.

**Out of scope:** Authentication, backend/database, uploads, messaging/notifications, formal approvals, automated plan generation, advanced analytics, department administration, HRIS integrations, and complex automation.

## Mock data

Include Sarah, David, Emily, Engineering/Marketing/Design, and employees at different stages. Include a company-wide checklist, a ready Standard Engineering checklist, an additional Engineering draft, and other department checklists with realistic readiness. Company examples include employment documents, handbook, orientation, benefits, and security training; Engineering examples include development environment, system access, documentation, team introductions, and department training. Use clearly identified mock resources instead of broken or invented links. Counts, metrics, details, and progress must agree.

## Product decisions and trade-offs

- Reusable company and department checklists reduce repetitive setup and improve consistency.
- Dashboard handles people and progress; Checklist Library handles reusable requirements. Shared management components reduce complexity while preserving scope and permissions.
- Publication replaces manual sharing; HR explicitly chooses what to assign rather than relying on sophisticated automated plan generation.
- Managers need ownership and progress; employees need an understandable next action and timeline.
- Automatic completion avoids assuming a formal approval policy. Optional configurable sign-off may be explored later, outside V1.
- Task snapshots protect active plans from unexpected template edits. Mock resources avoid unrelated integration work.

## Management dashboard and progress refinement

- Preserve the original dashboard structure and the four informational status cards to minimize cognitive load. **Needs Attention** was initially an interactive dashboard metric; it is now a dedicated employee list view alongside All Employees, separating overview metrics from actionable exceptions. Its count is scoped to the current role and counts employees with at least one overdue task. Overdue tasks are the only MVP attention trigger; the list view supports future intervention scenarios without a dashboard redesign.
- Consolidate the overdue count within the employee progress summary alongside total, completed, remaining, and overall progress. Overdue remains an attention indicator, not a separate lifecycle status or warning panel.
- Provide lightweight All Tasks, Overdue, Upcoming, and Completed filters with counts. Keep the original checklist grouping and hide empty groups; upcoming means incomplete and not overdue.
- Sarah retains company-wide visibility and assignment; David remains scoped to Engineering. The employee experience is unchanged. Automated reminders, messaging, escalations, advanced risk scoring, and other exception management capabilities remain outside the MVP.

## Acceptance scenarios

1. **Department publication:** David creates or edits Engineering checklist, saves draft, publishes; Sarah sees it as assignable.
2. **Assignment:** Sarah enters a new employee, selects Engineering, reviews and assigns ready company and Engineering checklists; the plan appears in HR and Engineering dashboards and can be selected by the employee.
3. **Task completion:** The employee opens Up Next and completes a task; employee, Sarah, and David see consistent progress.
4. **Automatic completion:** Completing all tasks gives Completed in all roles; reopening one recalculates progress and status.
5. **Edge cases:** Required fields block assignment; drafts and empty plans cannot be assigned; missing department checklists warn and require acknowledgment; managers cannot see other departments; unauthorized editing is unavailable; template edits do not alter assigned tasks; empty searches are explained; refresh retains state.

## Iteration and implementation history

- Product definition, MVP scope, workflows, information architecture, and initial low-fidelity wireframes were established in ChatGPT before this brief. Their precise earlier transcripts and wireframes were not supplied in the project folder; this document records the decisions provided in the brief rather than inventing missing history.
- V1 was built in the desktop project folder as a dependency-free browser application using JavaScript modules, CSS, local storage, and a small Node development server. This was chosen as a simple, reliable prototype implementation under the time constraint. The employee selector and demo reset support the acceptance scenarios.
- Business-logic tests cover calculated progress/reopening and independent task snapshots with date offsets. The local server and JavaScript syntax were checked. Browser automation was unavailable during the initial build, so a full interactive end-to-end acceptance pass remains outstanding.
- **V2 in progress:** Refined the shared management dashboard and employee progress detail to surface overdue work through a scoped attention count and lightweight task filters. Further screen-by-screen review remains planned.
- **V3 planned:** Test the complete workflow, resolve critical issues, and prepare final delivery. The assessment video should demonstrate customer value to Sarah, with a shorter explanation to MangoApps of problem decomposition, AI use, product decisions, assumptions, and evolution.

## Deliverables and limitations

Deliver a functional browser prototype, Git repository, README with setup, overview, scope, assumptions, limitations and demo instructions, and this product record. The prototype uses local browser storage, so separate users or browsers do not share data. Role permissions are simulated; no real employee data should be used. The full browser acceptance scenarios require interactive verification before claiming all P0 behavior is proven.
