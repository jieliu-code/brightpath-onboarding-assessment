# BrightPath Employee Onboarding Hub

BrightPath is a functional browser-based onboarding prototype for a 150-person company. It brings HR, department managers, and new employees together around reusable checklists, explicit assignment, and shared progress. It was built for the MangoApps Associate Product Manager AI Builder assessment. See [PRODUCT.md](PRODUCT.md) for the product requirements, decisions, and iteration history.

## Quick start

This repository contains a review snapshot of the prototype. See [PRODUCT.md](PRODUCT.md) for the design decisions and iteration history.

Open `index.html` in a desktop browser. The page is self-contained and requires no installation. Use fictional data only.

For a local server, run `npm start` with Node.js 18 or later and open <http://localhost:4173>. No packages need to be installed. Use the same browser and address throughout the walkthrough because the file and server versions store progress separately.

## Suggested walkthrough

1. As **Sarah**, open **Needs Attention** and view an employee’s overdue tasks. Return to **All Employees**.
2. Select **Assign Onboarding**. Add a fictional Engineering hire, choose published company and Engineering checklists, and confirm the assignment.
3. Switch to **David** using **View as**. Find the new hire on the Engineering dashboard and review the assigned tasks.
4. Switch to the **Employee** role and select the same hire. Complete a task, then return to Sarah’s dashboard to check the updated progress.

## Demo and implemented features

Use **View as** in the sidebar to switch between Sarah (HR), David (Engineering manager), and an employee. The employee selector lets you inspect a newly assigned plan.

- HR and Engineering dashboards show derived status and progress, search, filters, and individual progress details.
- The shared checklist library and editor support role-scoped creation, editing, drafts, publication, and status explanations. Published department checklists become available to HR.
- HR can enter employee details, select ready company and department checklists, acknowledge a missing department checklist, and assign a plan.
- Employees see their profile, progress, next task, timeline, and task details. Completing or reopening tasks updates progress across roles; completing all tasks automatically completes onboarding.
- Demo data persists in the current browser's local storage. **Reset demo data** restores the sample data.

## Automated checks and local build

Run `npm test` for the automated checks. After editing the source, use `npm run standalone` to regenerate `index.html`. Running `npm run build` also creates the static files in `dist/`.

## Assumptions and known limitations

- Roles and permissions are simulated in the browser; there is no authentication, backend, database, production access control, messaging, approvals, or external integration. Do not use real employee or sensitive data.
- Local storage is specific to a browser and origin, is not shared between users or devices, and can be cleared.
- Assignment snapshots task definitions; later edits to a template do not change assigned plans. All tasks are required. Status and progress are derived from completion.
- Due dates use calendar-day offsets relative to the start date. Resource links are optional; sample tasks do not depend on external services.
- The prototype has automated checks for progress and task snapshots, but the complete interactive browser acceptance workflow has not yet been verified because browser automation was unavailable during V1 development. Screen-by-screen UX refinement remains planned.
