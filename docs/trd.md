# XEBURE — TECHNICAL REQUIREMENTS DOCUMENT

**Product:** Xebure  
**Type:** Digital Design & Development Studio Platform  
**Framework:** Next.js  
**Language:** TypeScript  
**Architecture:** Full-stack web application  
**Database:** PostgreSQL  
**Document Version:** 1.0

---

# 01 — TECHNICAL OBJECTIVE

Xebure must be implemented as a production-ready, scalable full-stack web application.

The system consists of:

```text
Public Website
      │
      ├── Portfolio
      ├── Services
      ├── About
      ├── Process
      ├── Contact
      └── Project Request
              │
              ▼
          API Layer
              │
              ▼
          PostgreSQL
              │
              ▼
       Admin / Internal System
```

The architecture must support future expansion into:

- Client portal
- Project management
- Proposals
- Payments
- Invoices
- CRM
- AI-assisted workflows

---

# 02 — TECHNOLOGY STACK

## Frontend

```text
Next.js
React
TypeScript
Tailwind CSS
Motion / Framer Motion
```

Use the latest stable versions compatible with the project.

---

## Backend

Use Next.js server-side capabilities where practical.

```text
Next.js Route Handlers
Server Actions where appropriate
TypeScript
```

Do not introduce a separate backend server unless a real requirement justifies it.

---

## Database

```text
PostgreSQL
```

Recommended ORM:

```text
Prisma
```

Alternative:

```text
Drizzle ORM
```

Choose one ORM and use it consistently.

---

## Validation

```text
Zod
```

Validation schemas should be shared where practical between frontend and backend.

---

## Authentication

The public website does not require authentication.

Authentication is required for:

```text
/admin
```

The authentication system must be replaceable so a future authentication provider can be introduced without rewriting the application.

---

## File Storage

Project uploads should use object storage.

Possible providers:

```text
S3-compatible storage
Cloudflare R2
Supabase Storage
```

Do not store uploaded files directly inside PostgreSQL.

---

## Email

Use a transactional email provider.

The implementation should keep the email provider behind a service abstraction.

Example:

```text
EmailService
├── sendProjectConfirmation()
├── sendNewLeadNotification()
└── sendContactNotification()
```

---

# 03 — APPLICATION ARCHITECTURE

Recommended structure:

```text
src/
│
├── app/
│   ├── page.tsx
│   │
│   ├── work/
│   │   ├── page.tsx
│   │   └── [slug]/
│   │       └── page.tsx
│   │
│   ├── services/
│   │   ├── page.tsx
│   │   └── [slug]/
│   │       └── page.tsx
│   │
│   ├── about/
│   │   └── page.tsx
│   │
│   ├── process/
│   │   └── page.tsx
│   │
│   ├── start-project/
│   │   └── page.tsx
│   │
│   ├── contact/
│   │   └── page.tsx
│   │
│   ├── privacy/
│   │   └── page.tsx
│   │
│   ├── terms/
│   │   └── page.tsx
│   │
│   ├── admin/
│   │   ├── page.tsx
│   │   ├── leads/
│   │   └── projects/
│   │
│   └── api/
│       ├── project-request/
│       ├── contact/
│       ├── projects/
│       ├── services/
│       └── admin/
│
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── hero/
│   ├── work/
│   ├── services/
│   ├── process/
│   ├── testimonials/
│   ├── forms/
│   ├── admin/
│   ├── ui/
│   └── motion/
│
├── lib/
│   ├── db/
│   ├── auth/
│   ├── email/
│   ├── storage/
│   ├── validation/
│   ├── analytics/
│   └── utils/
│
├── data/
│
├── types/
│
└── config/
```

---

# 04 — ROUTING

Public routes:

```text
/
 /work
 /work/[slug]

 /services
 /services/[slug]

 /about
 /process

 /start-project
 /contact

 /privacy
 /terms
```

Admin:

```text
/admin
/admin/leads
/admin/leads/[id]
/admin/projects
/admin/projects/[id]
```

API:

```text
/api/project-request
/api/contact
/api/projects
/api/projects/[slug]
/api/services
/api/admin/leads
/api/admin/leads/[id]
```

---

# 05 — RENDERING STRATEGY

Use Next.js rendering intentionally.

### Server Components

Use for:

- Public pages
- Portfolio data
- Services
- Case studies
- SEO metadata
- Static content

### Client Components

Use only when interaction is required.

Examples:

- Navigation menu
- Project filters
- Animations
- Project form
- File uploader
- Interactive UI
- Admin dashboard

Do not make entire pages client components unnecessarily.

---

# 06 — DATA FLOW

Public project:

```text
Browser
   ↓
Next.js Server Component
   ↓
Database / Content Source
   ↓
Project Data
   ↓
Rendered Page
```

Project request:

```text
User
 ↓
Project Form
 ↓
Client Validation
 ↓
POST /api/project-request
 ↓
Server Validation
 ↓
Database
 ↓
File Storage
 ↓
Email Service
 ↓
Success Response
```

---

# 07 — DATABASE ARCHITECTURE

PostgreSQL should be the source of truth for dynamic business data.

Core entities:

```text
User
ProjectRequest
ProjectFile
PortfolioProject
Service
Testimonial
Contact
AdminNote
ActivityLog
```

---

# 08 — USER TABLE

```text
users
```

Fields:

```text
id
email
name
role
createdAt
updatedAt
```

Roles:

```text
ADMIN
STAFF
```

Do not expose internal user information through public APIs.

---

# 09 — PROJECT REQUEST TABLE

```text
project_requests
```

Fields:

```text
id
projectNumber
name
company
email
phone
projectType
services
budget
timeline
description
currentWebsite
references
status
createdAt
updatedAt
```

Status enum:

```text
NEW
REVIEWING
CONTACTED
DISCOVERY
PROPOSAL
NEGOTIATION
WON
LOST
```

---

# 10 — PROJECT FILE TABLE

```text
project_files
```

Fields:

```text
id
projectRequestId
fileName
storageKey
fileType
fileSize
createdAt
```

Relationship:

```text
ProjectRequest
      │
      └── ProjectFiles[]
```

Files must not be stored as binary blobs in PostgreSQL.

---

# 11 — PORTFOLIO PROJECT TABLE

```text
portfolio_projects
```

Fields:

```text
id
title
slug
description
category
client
year
services
technologies
coverImage
gallery
challenge
solution
results
liveUrl
featured
createdAt
updatedAt
```

The slug must be unique.

---

# 12 — SERVICE TABLE

```text
services
```

Fields:

```text
id
name
slug
shortDescription
description
deliverables
technologies
featured
createdAt
updatedAt
```

---

# 13 — TESTIMONIAL TABLE

```text
testimonials
```

Fields:

```text
id
clientName
company
role
content
image
featured
createdAt
```

Only genuine testimonials should be published.

---

# 14 — CONTACT TABLE

```text
contacts
```

Fields:

```text
id
name
email
company
message
status
createdAt
```

Status:

```text
NEW
READ
RESPONDED
ARCHIVED
```

---

# 15 — ADMIN NOTE TABLE

```text
admin_notes
```

Fields:

```text
id
projectRequestId
authorId
content
createdAt
updatedAt
```

Notes are private.

They must never be exposed to public users.

---

# 16 — ACTIVITY LOG

```text
activity_logs
```

Fields:

```text
id
projectRequestId
actorId
action
metadata
createdAt
```

Examples:

```text
LEAD_CREATED
STATUS_CHANGED
NOTE_ADDED
CONTACTED
PROPOSAL_SENT
```

---

# 17 — PROJECT REQUEST API

Endpoint:

```text
POST /api/project-request
```

Request:

```json
{
  "name": "John Doe",
  "company": "Example",
  "email": "john@example.com",
  "phone": "+91XXXXXXXXXX",
  "projectType": "BUSINESS_WEBSITE",
  "services": [
    "WEB_DESIGN",
    "WEB_DEVELOPMENT"
  ],
  "budget": "50K_1L",
  "timeline": "1_2_MONTHS",
  "description": "Project description",
  "currentWebsite": "",
  "references": []
}
```

Server process:

```text
Validate
 ↓
Sanitize
 ↓
Rate Limit
 ↓
Create Project Request
 ↓
Create Project Number
 ↓
Upload Files
 ↓
Create Activity Log
 ↓
Send Customer Email
 ↓
Send Team Notification
 ↓
Return Success
```

---

# 18 — API RESPONSE

Success:

```json
{
  "success": true,
  "projectId": "uuid",
  "projectNumber": "XB-1024"
}
```

Failure:

```json
{
  "success": false,
  "error": "Unable to submit project request."
}
```

Never expose internal database errors to the client.

---

# 19 — FORM VALIDATION

Use Zod.

Example schema requirements:

```text
name
required
minimum length

email
required
valid email

projectType
required
valid enum

budget
required
valid enum

timeline
required
valid enum

description
required
minimum length
maximum length
```

Server validation is mandatory.

---

# 20 — FILE UPLOAD SYSTEM

The upload process:

```text
User
 ↓
Select File
 ↓
Client Validation
 ↓
Upload
 ↓
Server Validation
 ↓
Object Storage
 ↓
Database File Record
```

Validate:

- Extension
- MIME type
- Size
- File count

Use generated storage keys rather than user-provided filenames.

---

# 21 — RATE LIMITING

Protect:

```text
POST /api/project-request
POST /api/contact
POST /api/admin/*
```

Rate limiting should be applied server-side.

Use an external rate-limit store if the deployment environment is distributed/serverless.

---

# 22 — SPAM PROTECTION

Project and contact forms should support anti-spam protection.

Possible mechanisms:

- Honeypot
- Rate limiting
- CAPTCHA/Turnstile
- Request fingerprinting
- Server-side validation

The system should not depend on only one anti-spam technique.

---

# 23 — EMAIL ARCHITECTURE

Create an abstraction:

```text
lib/email/
├── email.service.ts
├── templates/
│   ├── project-confirmation.tsx
│   ├── new-lead.tsx
│   └── contact-notification.tsx
```

Functions:

```text
sendProjectConfirmation()
sendNewLeadNotification()
sendContactNotification()
```

The rest of the application should not depend directly on a specific email provider.

---

# 24 — ADMIN AUTHENTICATION

The public site requires no login.

Admin requires authentication.

Authorization:

```text
ADMIN
STAFF
```

Permissions should be checked server-side.

Example:

```text
ADMIN
├── View Leads
├── Update Leads
├── Add Notes
├── Manage Projects
└── Manage Content

STAFF
├── View Leads
├── Add Notes
└── Update Assigned Projects
```

---

# 25 — ADMIN SECURITY

Protect:

```text
/admin/*
/api/admin/*
```

Do not rely on:

```text
display:none
client-side route checks
localStorage-only authentication
```

Authorization must occur on the server.

---

# 26 — PORTFOLIO DATA

Portfolio should be data-driven.

Example:

```typescript
{
  title,
  slug,
  description,
  category,
  client,
  year,
  services,
  technologies,
  coverImage,
  gallery,
  challenge,
  solution,
  results,
  liveUrl,
  featured
}
```

Adding a project should not require modifying UI components.

---

# 27 — IMAGE SYSTEM

Use Next.js image optimization.

Requirements:

- Responsive images
- Lazy loading
- Proper dimensions
- Appropriate formats
- Blur/placeholder where useful
- Correct alt text

Avoid loading large original images when a smaller version is sufficient.

---

# 28 — SEO ARCHITECTURE

Use Next.js Metadata API.

Every dynamic project page must generate:

```text
title
description
canonical
OpenGraph
social image
```

Generate:

```text
/sitemap.xml
/robots.txt
```

Use structured data where appropriate.

Potential schema:

```text
Organization
CreativeWork
Service
BreadcrumbList
```

---

# 29 — PERFORMANCE ARCHITECTURE

Priorities:

### 1

Server-render public content.

### 2

Minimize client JavaScript.

### 3

Optimize images.

### 4

Lazy-load expensive components.

### 5

Dynamically import 3D libraries.

### 6

Avoid unnecessary animation calculations.

### 7

Avoid blocking network requests.

---

# 30 — ANIMATION ARCHITECTURE

Use a centralized motion system.

Create:

```text
components/motion/
├── FadeIn
├── Reveal
├── SlideIn
├── PageTransition
├── Magnetic
└── Stagger
```

Avoid implementing slightly different animation logic in every component.

---

# 31 — REDUCED MOTION

Respect:

```text
prefers-reduced-motion
```

When enabled:

- Disable unnecessary movement
- Reduce transition duration
- Disable decorative animations
- Keep functional transitions

The website must remain usable.

---

# 32 — RESPONSIVE ARCHITECTURE

Breakpoints should be centralized.

Design for:

```text
Mobile
Tablet
Laptop
Desktop
Large Desktop
```

Do not build mobile as an afterthought.

---

# 33 — ACCESSIBILITY

Use semantic HTML:

```text
header
nav
main
section
article
footer
button
form
label
```

Requirements:

- Keyboard support
- Focus management
- Screen reader labels
- Form error announcements
- Accessible navigation
- Accessible modal dialogs

---

# 34 — ERROR HANDLING

Next.js should have:

```text
error.tsx
not-found.tsx
loading.tsx
```

Relevant sections should have loading and error states.

API errors should return appropriate HTTP status codes.

Examples:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
429 Too Many Requests
500 Internal Server Error
```

---

# 35 — LOGGING

Production logs should capture:

- API failures
- Authentication failures
- Upload failures
- Email failures
- Database errors

Do not log:

- Passwords
- Tokens
- Sensitive customer information
- Private admin notes

---

# 36 — ENVIRONMENT VARIABLES

Example:

```text
DATABASE_URL=
AUTH_SECRET=
STORAGE_ENDPOINT=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_BUCKET=
EMAIL_API_KEY=
ADMIN_EMAIL=
ANALYTICS_ID=
```

Never commit secrets to Git.

Provide:

```text
.env.example
```

with placeholders only.

---

# 37 — CONFIGURATION

Create a central configuration layer.

Example:

```text
config/
├── site.ts
├── navigation.ts
├── services.ts
└── environment.ts
```

Centralize:

- Site name
- URLs
- Navigation
- Social links
- Feature flags

---

# 38 — TESTING STRATEGY

Testing should exist at multiple levels.

### Unit Tests

Test:

- Validation
- Utility functions
- Data transformations
- Business logic

### Integration Tests

Test:

- Project submission
- Database operations
- File handling
- Email triggers

### E2E Tests

Test:

```text
Homepage
↓
Work
↓
Project
↓
Start Project
↓
Form submission
↓
Success
```

---

# 39 — CRITICAL E2E TEST

The most important test:

```text
Visitor
 ↓
Start Project
 ↓
Fill all steps
 ↓
Upload file
 ↓
Submit
 ↓
Database record created
 ↓
Confirmation email triggered
 ↓
Team notification triggered
 ↓
Success page shown
```

If this flow breaks, the primary business function of Xebure is broken.

---

# 40 — SECURITY TESTING

Test:

- Unauthorized admin access
- Invalid API requests
- SQL injection attempts
- XSS attempts
- Malicious uploads
- Oversized uploads
- Rate-limit behavior
- Invalid authentication
- Permission escalation

---

# 41 — DEPLOYMENT

Recommended deployment architecture:

```text
Git Repository
      ↓
CI/CD
      ↓
Production Build
      ↓
Next.js Deployment
      │
      ├── PostgreSQL
      ├── Object Storage
      └── Email Provider
```

Environment-specific configuration:

```text
Development
Preview
Production
```

---

# 42 — CI/CD

Every pull request should run:

```text
Install
 ↓
Lint
 ↓
Type Check
 ↓
Unit Tests
 ↓
Build
```

Production deployment should only occur after required checks pass.

---

# 43 — CODE QUALITY

Requirements:

- TypeScript strict mode
- ESLint
- Consistent formatting
- No unnecessary `any`
- Reusable components
- Clear naming
- Small focused functions
- No duplicated business logic

Avoid:

```text
// @ts-ignore
any everywhere
huge components
duplicate validation
hardcoded business data
```

unless there is a documented reason.

---

# 44 — ARCHITECTURAL PRINCIPLES

### Principle 1

Keep public pages fast.

### Principle 2

Keep business logic on the server.

### Principle 3

Validate everything at system boundaries.

### Principle 4

Keep UI components reusable.

### Principle 5

Keep content separate from presentation.

### Principle 6

Keep third-party services behind abstractions.

### Principle 7

Design for future client/project management features.

---

# 45 — FUTURE CLIENT PORTAL

The architecture should allow:

```text
Client
 ↓
Login
 ↓
Dashboard
 ↓
Project
 ├── Timeline
 ├── Tasks
 ├── Files
 ├── Messages
 ├── Milestones
 ├── Approvals
 └── Payments
```

Do not implement this in MVP unless required.

However, database and API architecture should not prevent it.

---

# 46 — FUTURE PAYMENT SYSTEM

Possible future integration:

```text
Project
 ↓
Proposal
 ↓
Payment Request
 ↓
Payment Gateway
 ↓
Transaction
 ↓
Invoice
```

Payments should be isolated in their own service/module.

Do not mix payment logic directly into the project-request form.

---

# 47 — FUTURE CRM

Potential entities:

```text
Lead
Contact
Company
Opportunity
Proposal
Project
Client
```

The current lead architecture should be extensible toward this model.

---

# 48 — OBSERVABILITY

Production monitoring should eventually include:

```text
Uptime
API Errors
Database Errors
Form Failures
Upload Failures
Email Failures
Performance
Traffic
Conversion
```

Critical failures should be detectable without manually checking logs.

---

# 49 — BACKUP & RECOVERY

Database:

- Automated backups
- Retention policy
- Restore testing

Uploaded files:

- Redundant object storage where appropriate
- Recovery strategy

Critical business data must not depend on a developer's local machine.

---

# 50 — DATA PRIVACY

Customer data must be handled responsibly.

Requirements:

- Privacy policy
- Data minimization
- Access control
- Secure storage
- Secure transmission
- Data deletion process
- No unnecessary tracking

Do not collect information that isn't required for the business workflow.

---

# 51 — DEVELOPMENT PHASES

## Phase 1 — Foundation

```text
Next.js
TypeScript
Tailwind
Database
ORM
Project structure
Design system
```

## Phase 2 — Marketing Website

```text
Home
Work
Services
About
Process
Contact
```

## Phase 3 — Lead System

```text
Project Wizard
Validation
File Upload
API
Database
Email
```

## Phase 4 — Admin

```text
Authentication
Dashboard
Lead Management
Notes
Status
Activity
```

## Phase 5 — Quality

```text
SEO
Accessibility
Performance
Security
Testing
Analytics
```

## Phase 6 — Production

```text
CI/CD
Deployment
Monitoring
Backups
Domain
Production verification
```

---

# 52 — MVP TECHNICAL DEFINITION

The MVP is complete when the following system works end-to-end:

```text
                    XEBURE
                       │
                       ▼
                 Public Website
                       │
                       ▼
                Start a Project
                       │
                       ▼
                 Multi-step Form
                       │
                       ▼
                   Validation
                       │
                       ▼
                    API
                       │
              ┌────────┴────────┐
              ▼                 ▼
          PostgreSQL        File Storage
              │
              ▼
        Lead Created
              │
        ┌─────┴─────┐
        ▼           ▼
     Customer      Xebure
      Email         Team
        │           │
        └─────┬─────┘
              ▼
        Admin Dashboard
```

---

# 53 — PRODUCTION CHECKLIST

Before launch:

### Application

- [ ] All routes work
- [ ] No broken links
- [ ] No major console errors
- [ ] Production build succeeds

### Database

- [ ] Migrations tested
- [ ] Indexes configured
- [ ] Backups configured

### Forms

- [ ] Validation works
- [ ] Spam protection works
- [ ] Rate limiting works
- [ ] File uploads work

### Security

- [ ] Admin protected
- [ ] API protected
- [ ] Secrets secured
- [ ] Upload validation enabled

### Performance

- [ ] Images optimized
- [ ] Fonts optimized
- [ ] Animations optimized
- [ ] Lighthouse tested

### SEO

- [ ] Metadata
- [ ] Sitemap
- [ ] Robots
- [ ] OpenGraph
- [ ] Structured data

### Accessibility

- [ ] Keyboard navigation
- [ ] Focus states
- [ ] Form labels
- [ ] Reduced motion

### Deployment

- [ ] Production environment
- [ ] Domain
- [ ] SSL
- [ ] Monitoring
- [ ] Backups

---

# 54 — TECHNICAL SUCCESS CRITERIA

Xebure's technical implementation should satisfy five core principles:

### Fast

The website should feel instant.

### Reliable

Project submissions must not disappear.

### Secure

Customer and internal data must be protected.

### Maintainable

The codebase should be easy for the Xebure team to extend.

### Scalable

The architecture should support the future transition from:

```text
Agency Website
        ↓
Lead Generation Platform
        ↓
Client Portal
        ↓
Project Management Platform
```

---

# 55 — FINAL TECHNICAL PRINCIPLE

The implementation should **not over-engineer the MVP**.

Build the smallest architecture that is:

- Production-ready
- Secure
- Maintainable
- Fast
- Extensible

The first priority is:

> **Build an exceptional public website and a reliable project-lead pipeline.**

Everything else should be introduced when the business actually needs it.