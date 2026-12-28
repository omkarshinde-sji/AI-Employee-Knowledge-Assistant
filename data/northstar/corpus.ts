export type SeedDocument = {
  title: string;
  source: "jira" | "github" | "drive" | "outlook" | "kb";
  url: string;
  team: "engineering" | "hr" | "operations" | "company";
  visibility: "company" | "department";
  summary: string;
  content: string;
};

export const DEMO_USERS = [
  {
    email: "nina.patel@northstar.demo",
    password: "HelixDemo#2026",
    full_name: "Nina Patel",
    title: "Software Engineer, New Hire",
    department: "engineering",
    role: "employee",
  },
  {
    email: "arjun.mehta@northstar.demo",
    password: "HelixDemo#2026",
    full_name: "Arjun Mehta",
    title: "Staff Engineer",
    department: "engineering",
    role: "employee",
  },
  {
    email: "meera.iyer@northstar.demo",
    password: "HelixDemo#2026",
    full_name: "Meera Iyer",
    title: "HR Business Partner",
    department: "hr",
    role: "admin",
  },
] as const;

export const CONNECTORS = [
  {
    slug: "jira",
    name: "Jira",
    description: "Tickets, incidents, access requests, and on-call notes.",
  },
  {
    slug: "github",
    name: "GitHub",
    description: "Service READMEs, architecture notes, and contribution guides.",
  },
  {
    slug: "drive",
    name: "Google Drive",
    description: "Handbooks, policies, and onboarding documents.",
  },
  {
    slug: "outlook",
    name: "Outlook",
    description: "Operational emails, freeze notices, and welcome messages.",
  },
  {
    slug: "kb",
    name: "Internal KB",
    description: "Runbooks, API references, and ownership maps.",
  },
];

export const DOCUMENTS: SeedDocument[] = [
  {
    title: "New Employee Onboarding Handbook",
    source: "drive",
    url: "https://drive.northstar.demo/docs/onboarding-handbook",
    team: "company",
    visibility: "company",
    summary: "First-week checklist for every Northstar hire.",
    content: `# New Employee Onboarding Handbook

Welcome to Northstar Technologies. Your first week is designed so you can become productive without waiting on senior teammates for every answer.

## Day 1
Collect your laptop from IT on the 4th floor between 9:00 and 11:00. Sign in with your Northstar Google account. Join the #welcome and #it-help Slack channels. Complete the security awareness module in the Learning portal before the end of day 1.

## Day 2
Meet your onboarding buddy. Engineering hires should clone the northstar/platform repository and run the local setup in the Internal KB. HR and Operations hires should review the employee handbook and the tools directory.

## Accounts you will receive automatically
Google Workspace, Slack, Jira, GitHub (read access), and the Internal KB. Production access is never granted automatically. Follow the Production Access Policy and file Jira ticket type Access Request.

## Who to ask
Your manager owns role expectations. Your buddy owns tooling questions. Helix, the internal knowledge assistant, should be your first stop for process, API, and policy questions. Escalate to a senior teammate only if Helix cannot find a source.

## First-week success
By Friday you should have working local development, a completed security module, and a clear picture of your team's current Jira sprint.`,
  },
  {
    title: "Production Access Policy",
    source: "drive",
    url: "https://drive.northstar.demo/docs/production-access-policy",
    team: "company",
    visibility: "company",
    summary: "How employees request and receive production access.",
    content: `# Production Access Policy

Production systems at Northstar are restricted. New employees do not receive production access during onboarding.

## How to request production access
1. Complete the security awareness module.
2. Ask your manager to confirm business need in writing.
3. Create a Jira ticket of type Access Request in project NS. Use the summary format: Access Request: Production - <your name>.
4. Attach the manager confirmation. The ticket must name the systems you need: Payments API console, AWS production read-only, or the billing admin tool.
5. Platform on-call reviews Access Request tickets every weekday at 11:00 and 16:00 IST.

## Approval rules
Read-only production access requires manager approval plus platform on-call approval. Write access to production requires manager, platform lead, and security approval. Access expires after 90 days and must be renewed.

## Emergency access
During a Sev-1 incident, the on-call engineer may grant temporary break-glass access for four hours. This is logged automatically and reviewed the next business day.

## What new hires should not do
Do not ask a teammate to share credentials. Do not use a senior engineer's laptop. Shared production credentials are a policy violation.`,
  },
  {
    title: "NS-142 Access Request: Production onboarding path",
    source: "jira",
    url: "https://jira.northstar.demo/browse/NS-142",
    team: "engineering",
    visibility: "company",
    summary: "Canonical Jira example of a completed production access request.",
    content: `# NS-142 Access Request: Production onboarding path

Status: Done
Reporter: Nina Patel
Approver: Arjun Mehta, then Platform On-call

This ticket documents the standard path for a new engineer to get production access.

Nina completed the security module on day 1. Arjun confirmed that Nina needs read-only access to the Payments API console to investigate customer payment failures. Platform granted AWS production read-only and Payments console read-only. Write access was not requested.

Resolution notes: New hires should follow the Production Access Policy in Drive, then open an Access Request ticket. Typical turnaround is one business day if the security module is complete.

Linked documents: Production Access Policy, Security and Secrets Policy.`,
  },
  {
    title: "PTO and Leave Policy",
    source: "drive",
    url: "https://drive.northstar.demo/docs/pto-leave-policy",
    team: "hr",
    visibility: "department",
    summary: "Leave entitlements for Northstar employees, including new hires.",
    content: `# PTO and Leave Policy

This policy is maintained by People Operations.

## Paid time off for new employees
Full-time employees receive 18 days of paid time off per calendar year. New employees accrue PTO from their start date at 1.5 days per month. During the first 90 days, a new employee may use accrued PTO, but planned leave longer than two consecutive days needs manager approval.

## Sick leave
Employees receive 8 paid sick days per year. Sick leave does not require advance notice, but employees should inform their manager before standup if they will miss the day.

## Public holidays
Northstar observes 10 public holidays. The current-year holiday calendar is published in the HR Drive folder each January.

## How to apply
Submit leave in the HR portal at least 5 working days before planned PTO. Emergency leave can be submitted after the fact within 48 hours.

## Carry forward
Up to 6 unused PTO days may be carried into the next calendar year. Additional unused days expire on 31 December.`,
  },
  {
    title: "Performance Review Cycle",
    source: "drive",
    url: "https://drive.northstar.demo/docs/performance-review-cycle",
    team: "hr",
    visibility: "department",
    summary: "HR-only timeline for reviews, ratings, and compensation conversations.",
    content: `# Performance Review Cycle

This document is restricted to HR.

Northstar runs two review cycles: a mid-year check-in in June and a full review in December. New employees who join after 1 October skip the December rating and receive a 90-day onboarding review instead.

Managers submit ratings by 5 December. Calibration happens with HRBPs during the second week of December. Compensation conversations happen in the first two weeks of January.

Employees should not see draft calibration notes. Direct reports receive final ratings only after HR publishes them.`,
  },
  {
    title: "payments-api README",
    source: "github",
    url: "https://github.northstar.demo/northstar/payments-api/blob/main/README.md",
    team: "engineering",
    visibility: "company",
    summary: "Overview of the Payments API service and local development.",
    content: `# payments-api

The Payments API is the system of record for charges, refunds, and payment method vaulting at Northstar.

## Ownership
Owning team: Payments Platform. Primary owner: Arjun Mehta. Slack: #payments-platform.

## Local setup
Copy .env.example to .env. Start dependencies with docker compose up -d. Run npm install && npm run dev. The service listens on port 4040.

## Key endpoints
POST /v1/charges creates a charge.
POST /v1/refunds refunds a captured charge.
GET /v1/payments/:id returns payment status.

## Related docs
Authentication is documented in AUTH.md and in the Internal KB article Payments API authentication. Do not call production from a laptop without approved production access.`,
  },
  {
    title: "payments-api AUTH.md",
    source: "github",
    url: "https://github.northstar.demo/northstar/payments-api/blob/main/AUTH.md",
    team: "engineering",
    visibility: "company",
    summary: "Service-to-service authentication for the Payments API.",
    content: `# Payments API authentication

The Payments API does not accept end-user cookies. All callers authenticate with signed service tokens.

## Authentication flow
1. The calling service requests a short-lived token from the Northstar Identity service at POST /oauth/token using its client_id and client_secret.
2. The Identity service returns a JWT with audience payments-api and a 10 minute expiry.
3. The caller sends Authorization: Bearer <token> on every Payments API request.
4. Payments API validates the signature against the Identity JWKS, checks audience, expiry, and the required scope.

## Required scopes
charges:write is required to create charges.
refunds:write is required to issue refunds.
payments:read is required to fetch payment status.

## Local development
Use the sandbox client id payments-local from 1Password vault Engineering Shared. Never commit client secrets. Rotate sandbox secrets every 90 days.

## Common failures
401 means the token is missing, expired, or has the wrong audience.
403 means the token is valid but missing the required scope.
Clock skew above 60 seconds also produces 401.`,
  },
  {
    title: "Payments API authentication",
    source: "kb",
    url: "https://kb.northstar.demo/payments-api-authentication",
    team: "engineering",
    visibility: "company",
    summary: "Internal KB runbook for Payments API auth, retries, and support.",
    content: `# Payments API authentication

This runbook is the support-facing version of the GitHub AUTH.md file.

## How authentication works
Internal services authenticate to the Payments API with OAuth client credentials. The Identity service issues a JWT. The Payments API verifies the JWT and scopes. Browser apps never call the Payments API directly; they go through the Northstar BFF.

## Support checklist
If a partner service reports payment failures, first check whether Identity is healthy. Then confirm the caller is using audience payments-api. Then confirm the token includes charges:write or payments:read as needed.

## Who owns this
Payments Platform owns the API. Identity Platform owns token issuance. If authentication fails for every caller, page Identity on-call. If only one caller fails, that service owner should inspect its client credentials.

## Related sources
GitHub AUTH.md, payments-api README, and Jira NS-201 for the last production incident.`,
  },
  {
    title: "NS-201 Incident: Payments API outage and rollback",
    source: "jira",
    url: "https://jira.northstar.demo/browse/NS-201",
    team: "engineering",
    visibility: "company",
    summary: "Post-incident record for the last Payments API rollback.",
    content: `# NS-201 Incident: Payments API outage and rollback

Severity: Sev-1
Status: Resolved
Incident commander: Arjun Mehta

## What happened
A deploy of payments-api version 2.18.0 introduced a JWT audience check that rejected tokens issued with the legacy audience pay-api. Checkout traffic failed with 401 for 27 minutes.

## Why the last deploy was rolled back
The deploy was rolled back because authentication broke for the checkout BFF. The new audience check was correct for new tokens, but Identity was still minting some tokens with the legacy audience during a partial rollout. Version 2.18.0 was rolled back to 2.17.4 at 21:14 IST.

## Follow-up
Identity completed the audience migration the next morning. Payments added a compatibility window that accepts both audiences until 31 March. A deploy freeze was announced on Outlook until the compatibility patch landed.

## Customer impact
1,842 checkout attempts failed. No captured charges were lost. Support used the KB runbook to explain delays.`,
  },
  {
    title: "Deploy freeze notice",
    source: "outlook",
    url: "https://outlook.northstar.demo/mail/deploy-freeze-payments",
    team: "engineering",
    visibility: "company",
    summary: "Email announcing the Payments deploy freeze after NS-201.",
    content: `# Deploy freeze notice

From: Platform On-call
To: Engineering
Subject: Deploy freeze for payments-api and checkout BFF

Team,

Following incident NS-201, we are freezing deploys to payments-api and the checkout BFF until the audience compatibility patch is in production.

Allowed changes: Sev-1 hotfixes approved by the incident commander.
Not allowed: feature deploys, dependency bumps, and config experiments.

The freeze lifts after Payments confirms that both pay-api and payments-api audiences succeed in production for 24 hours. Watch #payments-platform for the all-clear.

Thanks,
Platform On-call`,
  },
  {
    title: "Billing service ownership",
    source: "kb",
    url: "https://kb.northstar.demo/billing-service-ownership",
    team: "company",
    visibility: "company",
    summary: "Who owns billing, invoices, and the billing admin tool.",
    content: `# Billing service ownership

The billing service creates invoices, applies credits, and exposes the billing admin tool used by Finance.

## Owners
Owning team: Revenue Systems.
Engineering owner: Priya Shah.
Finance partner: Rohan Das.
Slack: #revenue-systems.

## What billing owns
Invoice generation, tax calculation, credit notes, and dunning emails.

## What billing does not own
Card charges and refunds belong to Payments Platform. Customer identity belongs to Identity Platform.

## How to get help
File a Jira ticket in project RS for invoice defects. For production billing admin access, follow the Production Access Policy and name the billing admin tool on the Access Request.`,
  },
  {
    title: "Security and Secrets Policy",
    source: "drive",
    url: "https://drive.northstar.demo/docs/security-secrets-policy",
    team: "company",
    visibility: "company",
    summary: "Rules for credentials, secrets, and production data.",
    content: `# Security and Secrets Policy

Northstar employees must protect customer data and credentials.

## Secrets
Store secrets in 1Password. Engineering Shared is the vault for sandbox service credentials. Production secrets are available only to people with approved production access.

## Prohibited
Do not paste secrets into Slack, Jira, email, or Helix chat. Do not commit .env files. Do not share production credentials.

## Devices
Laptops must use disk encryption and the company password manager. Lost devices must be reported to IT within one hour.

## Customer data
Production customer data may be viewed only for a documented support or incident need. Exporting customer data to a personal device is forbidden.`,
  },
  {
    title: "Internal tools directory",
    source: "kb",
    url: "https://kb.northstar.demo/tools-directory",
    team: "company",
    visibility: "company",
    summary: "Map of internal tools and where to request access.",
    content: `# Internal tools directory

## Everyday tools
Slack for chat. Jira for work tracking. GitHub for code. Google Drive for documents. Outlook for email. Helix for knowledge search.

## Engineering tools
Payments console, AWS, Grafana, and PagerDuty. Access is requested through Jira Access Request tickets.

## HR tools
The HR portal is used for PTO, payslips, and personal details. People Operations owns the portal.

## Who to contact
IT help: #it-help. Access issues: file an Access Request. Knowledge you cannot find: ask Helix first, then your buddy.`,
  },
  {
    title: "Local development setup",
    source: "kb",
    url: "https://kb.northstar.demo/local-development-setup",
    team: "engineering",
    visibility: "company",
    summary: "How engineers set up the Northstar platform locally.",
    content: `# Local development setup

## Prerequisites
Node.js 22, Docker Desktop, Git, and access to the northstar GitHub organization.

## Steps
1. Clone northstar/platform.
2. Copy .env.example to .env.
3. Run docker compose up -d to start Postgres and Redis.
4. Run npm install && npm run dev.
5. Open http://localhost:3000 and sign in with your Northstar Google account.

## Payments sandbox
To exercise payments locally, run payments-api on port 4040 and use the sandbox client from 1Password. Local development never requires production access.

## Getting unblocked
If setup fails, search Helix for the error text. If Helix has no source, ask in #eng-help and include the command you ran.`,
  },
  {
    title: "NS-88 On-call rotation",
    source: "jira",
    url: "https://jira.northstar.demo/browse/NS-88",
    team: "engineering",
    visibility: "company",
    summary: "Current on-call expectations and escalation path.",
    content: `# NS-88 On-call rotation

The platform on-call rotation is weekly, handing over on Mondays at 10:00 IST.

## Responsibilities
Acknowledge PagerDuty alerts within 5 minutes. Lead Sev-1 and Sev-2 incidents. Review Access Request tickets at 11:00 and 16:00 IST.

## Escalation
If the primary on-call does not acknowledge in 5 minutes, PagerDuty pages the secondary. If both miss, the engineering manager is paged.

## New hires
New engineers shadow on-call after 60 days. They do not take primary on-call during the first quarter.`,
  },
  {
    title: "Welcome to Northstar",
    source: "outlook",
    url: "https://outlook.northstar.demo/mail/welcome-nina",
    team: "company",
    visibility: "company",
    summary: "HR welcome email with first-day logistics.",
    content: `# Welcome to Northstar

From: Meera Iyer, People Operations
Subject: Welcome to Northstar Technologies

Hi Nina,

Welcome to Northstar. Please arrive at reception at 9:00 on your start date. Bring a government ID. IT will issue your laptop after badge collection.

Your manager is Arjun Mehta. Your onboarding buddy is also listed in the Onboarding Handbook. Complete the security awareness module on day 1.

For leave, benefits, and payroll questions, reply to this email or visit People Operations on the 3rd floor. For engineering process questions, start with Helix and the Onboarding Handbook.

We are glad you are here.
Meera Iyer`,
  },
  {
    title: "CONTRIBUTING.md engineering workflow",
    source: "github",
    url: "https://github.northstar.demo/northstar/platform/blob/main/CONTRIBUTING.md",
    team: "engineering",
    visibility: "company",
    summary: "Pull request, review, and release workflow.",
    content: `# Contributing at Northstar

## Branching
Create a branch from main. Use the Jira key in the branch name, for example ns-142-prod-access.

## Pull requests
Open a pull request against main. At least one reviewer from the owning team is required. Payments and billing changes require a second reviewer.

## CI
CI must be green before merge. Do not merge during a declared deploy freeze unless the incident commander approves a hotfix.

## Releases
Platform deploys happen Tuesday and Thursday. Payments deploys follow the same window unless a freeze is active.`,
  },
  {
    title: "Laptop and account request guide",
    source: "kb",
    url: "https://kb.northstar.demo/laptop-account-requests",
    team: "operations",
    visibility: "company",
    summary: "How new hires get hardware and missing accounts.",
    content: `# Laptop and account request guide

IT issues laptops on day 1. If an account is missing after day 1, open a Jira ticket in project IT with type Access Request.

## Missing GitHub access
Ask your manager to add you to the northstar organization. New hires start with read access. Write access is granted after the first merged pull request.

## Replacement hardware
Damaged laptops are replaced within two business days. Loaner devices are available from IT.

## Software
Approved software is listed in the IT portal. Unapproved software requires a security review.`,
  },
];
