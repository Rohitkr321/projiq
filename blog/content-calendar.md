# Projiq Blog Content Calendar

Posts are written ahead by Claude and published automatically:
- `scheduled` = written and waiting in `/_scheduled/<slug>/` (not served on the site), or planned and not written yet
- `done` = live at the listed path

The n8n workflow "Projiq: blog auto-publish" runs `scripts/publish-scheduled.js --commit` on the server every day at 09:00 IST.
It publishes each post whose date has arrived, adds its cards and sitemap entry, marks it `done` here and pushes.
It emails projiqapp@gmail.com when a post goes live, and when fewer than 3 posts are left in the queue.
Keep the scheduled list filled about three months ahead (two posts a week, Tuesday and Friday).

---

## Queue

| # | Status | Keyword Target | Title | Path |
|---|--------|---------------|-------|------|
| 1 | done | best ai coding tools | Best AI Coding Tools for Engineering Teams in 2026 | /blog/best-ai-coding-tools/ |
| 2 | done | jira vs linear | Jira vs Linear: Which Is Better for Engineering Teams in 2026? | /blog/jira-vs-linear/ |
| 3 | done | sprint retrospective template | 7 Sprint Retrospective Templates Your Team Will Actually Use | /blog/sprint-retrospective-templates/ |
| 4 | done | how to write user stories | How to Write User Stories: Complete Guide with Examples | /blog/how-to-write-user-stories/ |
| 5 | done | kanban vs scrum | Kanban vs Scrum: Which Agile Framework Is Right for Your Team? | /blog/kanban-vs-scrum/ |
| 6 | done | dora metrics | DORA Metrics Explained: How to Measure Engineering Team Performance | /blog/dora-metrics/ |
| 7 | done | sprint planning meeting | How to Run an Effective Sprint Planning Meeting (2026 Guide) | /blog/sprint-planning-guide/ |
| 8 | done | product roadmap template | How to Build a Product Roadmap Your Engineers Will Actually Follow | /blog/product-roadmap-guide/ |
| 9 | done | technical debt | Technical Debt: How to Identify, Prioritize, and Pay It Down | /blog/technical-debt-management/ |
| 10 | done | okrs for engineering teams | OKRs for Engineering Teams: A Practical Guide with Real Examples | /blog/okrs-for-engineering-teams/ |
| 11 | done | sprint velocity | Sprint Velocity: What It Is, How to Measure It, and Why It Matters | /blog/sprint-velocity/ |
| 12 | done | engineering team structure | Engineering Team Structures: Squads, Tribes, and Guilds Explained | /blog/engineering-team-structure/ |
| 13 | done | story points estimation | Story Points vs Hours: How to Estimate User Stories Accurately | /blog/story-points-estimation/ |
| 14 | done | definition of done | Definition of Done vs Acceptance Criteria: What's the Difference? | /blog/definition-of-done/ |
| 15 | done | scrum ceremonies | Scrum Ceremonies: A Complete Guide to All 5 Events | /blog/scrum-ceremonies/ |
| 16 | done | engineering manager vs tech lead | Engineering Manager vs Tech Lead: Roles, Differences, and When You Need Both | /blog/engineering-manager-vs-tech-lead/ |
| 17 | done | how to run standup meeting | How to Run a Daily Standup That Doesn't Waste Everyone's Time | /blog/how-to-run-standup/ |
| 18 | done | software development lifecycle | The Software Development Lifecycle (SDLC) Explained for Engineering Teams | /blog/software-development-lifecycle/ |
| 19 | done | project management for startups | Project Management for Startups: How to Stay Organized While Moving Fast | /blog/project-management-for-startups/ |
| 20 | done | how to reduce meeting time | Engineering Teams: How to Cut Meeting Time in Half Without Losing Alignment | /blog/reduce-meeting-time/ |
| 21 | done | platform engineering | Platform Engineering: What It Is and Why Every Tech Company Needs It in 2026 | /blog/platform-engineering-guide/ (existing post; skipped to avoid a duplicate) |
| 22 | done | continuous deployment | Continuous Deployment for Engineering Teams: A Practical Getting-Started Guide | /blog/continuous-deployment-guide/ |
| 23 | done | burndown chart | How to Read a Burndown Chart (And What to Do When It Looks Wrong) | /blog/burndown-chart-guide/ |
| 24 | done | epic vs user story | Epics vs User Stories vs Tasks: The Complete Hierarchy Explained | /blog/epic-vs-user-story/ |
| 26 | done | how to prioritize backlog | How to Prioritize a Product Backlog: 5 Frameworks That Work | /blog/how-to-prioritize-backlog/ |
| 27 | done | engineering kpis | Engineering KPIs in the AI Era: 12 Metrics That Still Matter When AI Writes the Code | /blog/engineering-kpis/ |
| 28 | done | code review best practices | Code Review in the AI Era: How to Keep Fast Coding from Becoming Slow Delivery | /blog/code-review-best-practices/ |

---

## Scheduled (publish date order)

| # | Status | Publish date | Category | Title | Path |
|---|--------|--------------|----------|-------|------|
| 31 | done | 2026-12-15 | Engineering | How to Onboard New Engineers in 30 Days Without Slowing Down the Team | /blog/onboarding-new-engineers/ |
| 31c | done | 2026-12-18 | Productivity | ChatGPT Skydive: What OpenAI's Real-Time Computer Control Means for Software Teams | /blog/chatgpt-skydive/ |
| 31b | done | 2026-12-18 | Engineering | Software Engineering Trends for 2027: 9 Shifts Every Software Team Should Plan For | /blog/software-engineering-trends-2027/ |
| 32 | done | 2026-12-18 | Remote Work | Async-First Communication: How Engineering Teams Ship Without Constant Meetings | /blog/async-communication/ |
| 33 | scheduled | 2026-12-22 | Remote Work | Best Remote Work Tools for Engineering Teams in 2027 | /blog/remote-work-tools/ |
| 33b | done | 2026-12-20 | Project Management | How to Migrate from Jira or Trello Without Losing Work (Step-by-Step) | /blog/migrate-from-jira-or-trello/ |
| 34 | scheduled | 2026-12-25 | Engineering | Engineering Annual Planning: How to Set 2027 Goals Your Team Will Actually Hit | /blog/engineering-annual-planning/ |
| 35 | scheduled | 2026-12-29 | Project Management | Quarterly Planning for Engineering Teams: A Step-by-Step Process | /blog/quarterly-planning/ |
| 36 | scheduled | 2027-01-01 | Agile | WIP Limits: How to Set Them and Why They Make Teams Faster | /blog/wip-limits/ |
| 37 | scheduled | 2027-01-05 | Engineering | Cycle Time vs Lead Time: What's the Difference and How to Reduce Both | /blog/cycle-time-vs-lead-time/ |
| 38 | scheduled | 2027-01-08 | Scrum | How to Write a Good Sprint Goal (With 15 Examples) | /blog/sprint-goal-examples/ |
| 39 | scheduled | 2027-01-12 | Project Management | RACI Matrix: How to Assign Clear Ownership on Software Projects | /blog/raci-matrix/ |
| 40 | scheduled | 2027-01-15 | Product Management | How to Write a PRD Engineers Actually Read (Template and Example) | /blog/product-requirements-document/ |
| 41 | scheduled | 2027-01-19 | Engineering | Feature Flags: A Practical Guide to Safer Releases | /blog/feature-flags-guide/ |
| 42 | scheduled | 2027-01-22 | Scrum | Backlog Refinement: How to Run a Session That Actually Prepares the Next Sprint | /blog/backlog-refinement/ |
| 43 | scheduled | 2027-01-26 | Project Management | How to Prevent Scope Creep in Software Projects | /blog/scope-creep/ |
| 44 | scheduled | 2027-01-29 | Agile | How to Read a Cumulative Flow Diagram (With Examples) | /blog/cumulative-flow-diagram/ |
| 45 | scheduled | 2027-02-02 | Engineering | Bug Triage: A Simple Process to Prioritize and Fix Bugs Faster | /blog/bug-triage/ |
| 46 | scheduled | 2027-02-05 | Project Management | Trello vs Jira: Which Is Right for Your Team in 2027? | /blog/trello-vs-jira/ |
| 47 | scheduled | 2027-02-09 | Engineering | Developer Experience (DevEx): How to Measure and Improve It | /blog/developer-experience/ |
| 48 | scheduled | 2027-02-12 | Scrum | Sprint Capacity Planning: How to Calculate What Your Team Can Deliver | /blog/sprint-capacity-planning/ |
| 49 | scheduled | 2027-02-16 | Project Management | How to Write a Project Status Report Stakeholders Actually Read | /blog/project-status-report/ |
| 50 | scheduled | 2027-02-19 | Agile | Scrumban: How to Combine Scrum and Kanban (And When You Should) | /blog/scrumban/ |
| 51 | scheduled | 2027-02-23 | Engineering | How to Write a Technical Design Document (Template and Example) | /blog/technical-design-document/ |
| 52 | scheduled | 2027-02-26 | Product Management | Product Manager vs Project Manager: Roles, Skills and Who Does What | /blog/product-manager-vs-project-manager/ |
| 53 | scheduled | 2027-03-02 | Engineering | On-Call Best Practices: How to Run a Rotation That Doesn't Burn Out Your Team | /blog/on-call-best-practices/ |
| 54 | scheduled | 2027-03-05 | Scrum | How Long Should a Sprint Be? 1 vs 2 vs 4 Weeks Compared | /blog/sprint-length/ |
| 55 | scheduled | 2027-03-09 | Project Management | How to Build a Project Risk Register for Software Teams | /blog/risk-register/ |
| 56 | scheduled | 2027-03-12 | Productivity | Engineering Documentation: How to Keep Docs Useful Without Slowing Down | /blog/engineering-documentation/ |
| 57 | scheduled | 2027-03-16 | Project Management | ClickUp vs Jira: An Honest Comparison for Engineering Teams | /blog/clickup-vs-jira/ |
| 58 | scheduled | 2027-03-19 | Agile | Release Planning in Agile: How to Plan Releases Without Fixed-Scope Promises | /blog/release-planning/ |
| 59 | scheduled | 2027-03-23 | Project Management | How to Run a Project Kickoff Meeting (Agenda and Checklist) | /blog/project-kickoff-meeting/ |
| 60 | scheduled | 2027-03-26 | Product Management | Product Discovery: How Teams Decide What to Build Before They Build It | /blog/product-discovery/ |
| 61 | scheduled | 2027-03-30 | Productivity | Time Management for Engineering Managers: A Weekly System That Works | /blog/engineering-manager-time-management/ |

---

## How to write a scheduled post

1. Write the page at `/_scheduled/<slug>/index.html`, using the same HTML/CSS shell as the live posts (head, styles, nav, footer and scripts copied from a recent post such as `/blog/how-to-prioritize-backlog/`).
2. Date everything for the publish day: `article:published_time`, the Article JSON-LD `datePublished`/`dateModified`, and the visible `<time>`.
3. Include Article, BreadcrumbList and FAQPage JSON-LD; canonical, OG and Twitter tags; a sticky table of contents; an FAQ (at least 5 questions); a "Sources and further reading" section; the CTA box with a "Get started" button linking to https://app.projiq.app/login.
4. Aim for 1,800+ words of real, specific content. Only describe Projiq features that exist; do not invent integrations or numbers.
5. Link only to posts that are already live (or scheduled before this one), never to a future post.
6. Add `/_scheduled/<slug>/post.json`: `{ "slug", "date", "category", "title", "excerpt", "minutes", "icon" }` (icon is an HTML entity). The publisher builds the blog cards from it.
7. Do not add cards, sitemap entries or a video block yourself: the publisher and the blog video sync do that.
