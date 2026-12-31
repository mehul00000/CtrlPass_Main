# Xebure — Security Requirements

## 1. Overview

Xebure is a web design and development studio platform that collects customer project requirements, contact information, project references, and potentially uploaded files.

Security must protect:

- Customer personal information
- Project requirements
- Uploaded files
- Internal lead information
- Admin accounts
- Internal notes
- Database records
- API endpoints
- Authentication credentials
- Third-party service credentials

The security architecture must follow a **defense-in-depth** approach.

Security must never depend only on frontend validation or hidden UI elements.

---

# 2. Security Objectives

The platform must:

1. Protect customer data.
2. Prevent unauthorized access to admin functionality.
3. Secure project submissions.
4. Prevent malicious file uploads.
5. Protect APIs from abuse.
6. Prevent common web vulnerabilities.
7. Protect secrets and credentials.
8. Minimize stored personal information.
9. Maintain auditability of important admin actions.
10. Provide secure error handling without exposing internal information.

---

# 3. Security Architecture

The application follows:

```text
Browser
   ↓
Next.js Application
   ↓
API / Server Actions
   ↓
Validation Layer
   ↓
Authorization Layer
   ↓
Business Logic
   ↓
Database / Storage / Email Services
```

Security controls should be implemented at every boundary.

Never trust:

- Browser input
- Query parameters
- Form data
- Uploaded filenames
- Uploaded MIME types
- Client-side authentication state
- Client-side roles
- HTTP headers supplied by the client

---

# 4. Authentication

Public visitors do not require authentication.

Authentication is required for:

- Admin dashboard
- Lead management
- Project management
- Internal notes
- Internal activity logs
- Future client portal

Admin authentication must be handled server-side.

## Requirements

- Secure password hashing if passwords are used.
- Never store plaintext passwords.
- Use strong session management.
- Use secure session cookies.
- Use HTTP-only cookies.
- Use `Secure` cookies in production.
- Use appropriate `SameSite` protection.
- Implement session expiration.
- Support logout/session invalidation.
- Protect authentication endpoints from brute-force attacks.

Authentication secrets must never be exposed to client-side JavaScript.

---

# 5. Authorization

Authentication answers:

> Who are you?

Authorization answers:

> What are you allowed to do?

Every protected server endpoint must perform authorization checks.

Example roles:

```text
ADMIN
STAFF
```

Potential permissions:

| Action | ADMIN | STAFF |
|---|---:|---:|
| View leads | Yes | Yes |
| Update lead status | Yes | Yes |
| Add internal notes | Yes | Yes |
| View project files | Yes | Yes |
| Manage portfolio | Yes | Optional |
| Manage services | Yes | Optional |
| Manage users | Yes | No |
| Delete critical data | Yes | No |

Authorization must happen on the server.

Never rely on:

```text
if (user.role === "ADMIN")
```

only inside a React component.

The API must independently verify permissions.

---

# 6. Admin Route Protection

The following routes require authentication:

```text
/admin
/admin/leads
/admin/leads/[id]
/admin/projects
/admin/projects/[id]
```

The following API routes require authentication and authorization:

```text
/api/admin/*
```

Unauthenticated requests should return:

```text
401 Unauthorized
```

Authenticated users without permission should receive:

```text
403 Forbidden
```

Do not redirect API requests to the login page when an API status response is more appropriate.

---

# 7. Project Submission Security

The project submission form is a public endpoint and therefore a high-risk attack surface.

Endpoint:

```text
POST /api/project-request
```

The server must:

1. Parse the request.
2. Validate the payload.
3. Sanitize appropriate user-controlled values.
4. Apply rate limiting.
5. Apply spam protection.
6. Validate uploaded files.
7. Store only accepted data.
8. Generate the project ID server-side.
9. Create the database record.
10. Record an activity event.
11. Trigger email notifications safely.

Never trust the client-generated project ID.

---

# 8. Input Validation

All external input must be validated on the server.

Use:

```text
Zod
```

Validation must cover:

- Name
- Company
- Email
- Phone
- Project type
- Services
- Budget
- Timeline
- Description
- Website URL
- References
- File metadata

Example:

```text
Client validation
        ↓
Server validation
        ↓
Business validation
        ↓
Database
```

Client-side validation improves UX.

Server-side validation provides security.

---

# 9. Input Sanitization

User-controlled content must never be inserted directly into:

- HTML
- SQL queries
- Email templates
- Shell commands
- File paths
- Logs
- Dynamic code

Avoid dangerous HTML rendering.

Do not use:

```text
dangerouslySetInnerHTML
```

unless absolutely necessary and the content has been sanitized with a trusted sanitizer.

---

# 10. SQL Injection Protection

Never construct SQL queries using string concatenation.

Bad:

```text
"SELECT * FROM leads WHERE email = '" + email + "'"
```

Use the ORM/database parameterization instead.

Recommended:

```text
Prisma
```

or another ORM with parameterized queries.

All database operations must use safe query mechanisms.

---

# 11. XSS Protection

The application must protect against:

- Stored XSS
- Reflected XSS
- DOM-based XSS

User-generated content includes:

- Project descriptions
- Company names
- References
- Contact messages
- Internal notes

Escape content when rendering.

Avoid executing arbitrary HTML supplied by users.

Content Security Policy should be considered for production deployment.

---

# 12. CSRF Protection

State-changing requests must be protected against unauthorized cross-site requests.

Relevant operations include:

```text
POST
PUT
PATCH
DELETE
```

For cookie-based authentication:

- Use SameSite cookies.
- Validate request origin where appropriate.
- Use CSRF tokens where required by the authentication architecture.

Public forms should additionally use spam protection and rate limiting.

---

# 13. Rate Limiting

Rate limiting must protect public and sensitive endpoints.

At minimum:

```text
POST /api/project-request
POST /api/contact
Authentication endpoints
/api/admin/*
```

Rate limiting should consider:

- IP address
- User/session where available
- Endpoint
- Request frequency

For serverless/distributed deployment, use a shared rate-limit store rather than in-memory counters.

Return:

```text
429 Too Many Requests
```

when the limit is exceeded.

---

# 14. Spam Protection

The project form is a potential spam target.

Use multiple layers:

```text
Honeypot
+
Rate limiting
+
Server validation
+
CAPTCHA / Turnstile
+
Request fingerprinting where appropriate
```

The system should reject obvious automated submissions without harming legitimate users.

Spam protection must not expose internal implementation details to attackers.

---

# 15. File Upload Security

File uploads are one of the highest-risk features of the platform.

Supported file types:

```text
PNG
JPG
WEBP
PDF
ZIP
DOCX
```

Every uploaded file must be validated.

Validate:

- Extension
- MIME type
- File signature where possible
- File size
- Number of files
- Filename
- Storage key

Never trust the filename or browser-provided MIME type alone.

---

# 16. File Storage

Uploaded files must not be stored directly inside the application server filesystem.

Use object storage such as:

```text
Amazon S3
Cloudflare R2
Supabase Storage
```

Generate random storage keys.

Example:

```text
project-requests/
  <project-id>/
    <random-id>.pdf
```

Never use a raw user filename as the storage path.

---

# 17. Dangerous Files

Executable or potentially dangerous files must not be accepted unless explicitly required.

Reject files such as:

```text
.exe
.bat
.cmd
.ps1
.sh
.js
.vbs
.scr
.dll
```

ZIP files require additional consideration because they may contain malicious content.

If ZIP uploads are allowed:

- Validate archive size.
- Limit extraction if extraction is ever performed.
- Prevent path traversal.
- Never automatically execute contents.
- Never extract untrusted archives directly into an executable directory.

---

# 18. File Size Limits

The server must enforce upload limits.

Example policy:

```text
Maximum individual file size: configurable
Maximum number of files: configurable
Maximum total request size: configurable
```

These values should be environment/configuration driven rather than hardcoded throughout the application.

---

# 19. Path Traversal Protection

Never allow user input to directly determine filesystem paths.

Reject dangerous patterns such as:

```text
../
..\ 
absolute filesystem paths
```

Storage keys should be generated by the server.

---

# 20. Secure URLs

All production traffic must use HTTPS.

Requirements:

- HTTPS only
- Secure cookies
- HSTS where appropriate
- No mixed content
- HTTPS for external APIs
- HTTPS for object storage
- HTTPS for email provider APIs

Never transmit credentials or private project information over HTTP.

---

# 21. Environment Variables

Secrets must be stored in environment variables or a secure secret manager.

Examples:

```text
DATABASE_URL=
AUTH_SECRET=
STORAGE_ENDPOINT=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_BUCKET=
EMAIL_API_KEY=
ADMIN_EMAIL=
```

Never commit:

```text
.env
.env.local
production secrets
private API keys
database passwords
authentication secrets
```

Repository should contain:

```text
.env.example
```

with placeholder values only.

---

# 22. Client vs Server Environment Variables

Only variables explicitly intended for browser exposure may use:

```text
NEXT_PUBLIC_
```

Never expose:

```text
DATABASE_URL
AUTH_SECRET
STORAGE_SECRET_KEY
EMAIL_API_KEY
```

to the client.

---

# 23. Database Security

Database access must be server-side only.

The browser must never connect directly to PostgreSQL.

Requirements:

- Strong database credentials
- TLS where supported
- Least-privilege database user
- Automated backups
- Migration control
- Connection security
- Access logging where available

Production database credentials must not be shared with developers unnecessarily.

---

# 24. Database Access Control

Separate database permissions where practical.

Application users should not automatically receive unrestricted database privileges.

Administrative database access should be restricted to authorized personnel.

Do not expose database administration interfaces publicly.

---

# 25. Data Minimization

Only collect information required for the business process.

Potential customer data:

```text
Name
Company
Email
Phone
Project requirements
Budget
Timeline
Website
References
Uploaded files
```

Do not collect unrelated personal information.

Avoid retaining unnecessary data indefinitely.

---

# 26. Personal Data Protection

Customer information should be treated as confidential.

Access must be limited to authorized Xebure personnel.

Internal data must never be displayed publicly.

Examples of private information:

- Lead email
- Phone number
- Budget
- Project requirements
- Uploaded documents
- Internal notes
- Proposal information

---

# 27. Internal Notes

Admin notes are private.

They must:

- Never appear on public pages.
- Never be included in public API responses.
- Never be accessible without authorization.
- Be associated with the author.
- Be included in activity history where appropriate.

---

# 28. API Security

Every API endpoint must define:

- Authentication requirement
- Authorization requirement
- Input schema
- Output schema
- Allowed HTTP methods
- Rate limits
- Error behavior

Example:

```text
POST /api/project-request
Public
Rate limited
Zod validated
Spam protected
```

```text
GET /api/admin/leads
Authenticated
Admin/Staff
Rate limited
```

---

# 29. API Error Handling

Never expose internal errors.

Bad:

```json
{
  "error": "PrismaClientKnownRequestError: ..."
}
```

Good:

```json
{
  "success": false,
  "error": "Unable to process your request."
}
```

Detailed errors should be logged internally.

---

# 30. HTTP Security Headers

Production deployment should use appropriate security headers.

Recommended protections include:

```text
Content-Security-Policy
Strict-Transport-Security
X-Content-Type-Options
Referrer-Policy
Permissions-Policy
Frame protection
```

Header configuration must be tested against:

- Analytics
- Images
- Fonts
- Video
- Third-party APIs
- Payment providers
- Authentication providers

Do not blindly deploy an overly restrictive CSP that breaks legitimate functionality.

---

# 31. Clickjacking Protection

The application should prevent unauthorized embedding where appropriate.

Use:

```text
frame-ancestors
```

through Content Security Policy or equivalent protection.

Admin interfaces especially should not be freely frameable.

---

# 32. Authentication Attack Protection

Protect authentication against:

- Brute force
- Credential stuffing
- Session fixation
- Session theft
- Password spraying

Recommended controls:

- Rate limiting
- Strong passwords
- Secure sessions
- Session expiration
- Login monitoring
- Optional MFA for administrators

---

# 33. Session Security

Sessions should:

- Use secure cookies.
- Be HTTP-only.
- Have an appropriate expiration.
- Be invalidated on logout.
- Not contain unnecessary sensitive information.
- Be protected against session fixation.

Never store sensitive authentication tokens in localStorage when a secure HTTP-only session architecture is available.

---

# 34. Admin Account Security

Admin accounts have access to customer data and therefore require stronger protection.

Recommended:

```text
Strong password
+
MFA
+
Rate limiting
+
Secure session
+
Least privilege
+
Activity logging
```

Administrative access should be periodically reviewed.

---

# 35. Activity Logging

Important security and business events should be recorded.

Examples:

```text
LEAD_CREATED
STATUS_CHANGED
NOTE_ADDED
CONTACTED
PROPOSAL_SENT
ADMIN_LOGIN
ADMIN_LOGOUT
PERMISSION_CHANGED
FILE_UPLOADED
FILE_DELETED
```

Activity logs should contain:

- Actor
- Action
- Timestamp
- Relevant record ID
- Safe metadata

Do not log:

- Passwords
- Authentication tokens
- API keys
- Full payment credentials
- Sensitive secrets

---

# 36. Logging Security

Logs must not become a source of data leakage.

Never log:

```text
Passwords
JWTs
Session cookies
API keys
Database passwords
Storage secrets
Private notes unnecessarily
```

User-provided content should be logged carefully to prevent log injection.

---

# 37. Email Security

Email notifications may contain customer information.

Requirements:

- Use a trusted transactional email provider.
- Authenticate the sending domain.
- Configure SPF.
- Configure DKIM.
- Configure DMARC.
- Avoid unnecessary sensitive information in email.
- Never include credentials in emails.
- Never expose internal notes to customers.

Customer confirmation email should contain only relevant project submission information.

---

# 38. External Services

Third-party services should be isolated behind service abstractions.

Examples:

```text
EmailService
StorageService
AnalyticsService
CaptchaService
```

This prevents business logic from becoming tightly coupled to a specific vendor.

API keys must remain server-side.

---

# 39. Analytics Privacy

Analytics should collect only information required for product/business measurement.

Track events such as:

```text
PAGE_VIEW
PROJECT_VIEW
CTA_CLICK
FORM_STARTED
FORM_STEP_COMPLETED
FORM_ABANDONED
FORM_SUBMITTED
```

Avoid collecting unnecessary personally identifiable information.

Do not send project descriptions, phone numbers, internal notes, or uploaded files to analytics platforms.

---

# 40. Third-Party Scripts

Third-party scripts increase the attack surface.

Before adding a third-party script:

1. Identify its purpose.
2. Verify the provider.
3. Minimize permissions.
4. Check privacy implications.
5. Configure CSP appropriately.
6. Load it only where necessary.

Avoid unnecessary third-party dependencies.

---

# 41. Dependency Security

Dependencies must be regularly reviewed.

Use:

```text
npm audit
```

and dependency update tooling where appropriate.

Security updates should be prioritized.

Avoid abandoned packages for security-critical functionality.

Lock dependency versions through the package lockfile.

---

# 42. Secrets Management

Production secrets must be stored using the deployment platform's secret management system or a dedicated secret manager.

Never place secrets in:

- Git
- screenshots
- documentation
- frontend bundles
- public configuration
- error messages
- logs

If a secret is accidentally committed, rotate it immediately.

---

# 43. CORS

CORS should be restrictive.

The API should only allow trusted origins where cross-origin requests are actually required.

Do not use:

```text
Access-Control-Allow-Origin: *
```

for authenticated administrative APIs.

---

# 44. SSR and Server Component Security

Server Components must not accidentally expose private server-side data to the client.

Never pass:

```text
database credentials
private API keys
internal notes
authentication secrets
private storage keys
```

into client components.

Only send the minimum required data.

---

# 45. Server Actions

Server Actions must be treated as API endpoints.

Every Server Action must:

- Validate input.
- Authenticate where necessary.
- Authorize the operation.
- Rate limit sensitive operations where appropriate.
- Avoid trusting client-supplied IDs.
- Return safe errors.

---

# 46. Open Redirect Protection

Do not redirect users to arbitrary URLs supplied through query parameters or form fields.

If redirect URLs are supported, validate them against an allowlist.

---

# 47. SSRF Protection

If Xebure later fetches user-provided URLs, protect against Server-Side Request Forgery.

Potential dangerous targets include:

```text
localhost
127.0.0.1
private IP ranges
cloud metadata endpoints
internal network addresses
```

Do not automatically fetch arbitrary user-provided URLs from the server without validation.

---

# 48. URL Validation

Website and reference URLs should be validated.

Accept only expected schemes such as:

```text
https://
http://
```

Prefer HTTPS.

Reject dangerous schemes such as:

```text
javascript:
data:
file:
```

---

# 49. Content Security Policy

A CSP should be introduced carefully.

Example policy categories:

```text
default-src
script-src
style-src
img-src
font-src
connect-src
media-src
frame-src
frame-ancestors
```

The exact policy should be generated based on actual application dependencies.

Avoid allowing:

```text
unsafe-eval
```

unless technically unavoidable.

Avoid:

```text
*
```

as a broad source policy.

---

# 50. Security for the Project Wizard

Each form step must:

- Validate input.
- Prevent malformed data.
- Preserve only required state.
- Avoid exposing sensitive information in URLs.
- Prevent accidental duplicate submissions.

The final submission must always be validated again on the server.

A user must not be able to bypass steps simply by modifying frontend state.

---

# 51. Duplicate Submission Protection

Prevent accidental duplicate project requests.

Possible mechanisms:

- Submission lock on client
- Server-side idempotency key
- Duplicate detection
- Request token

The server must remain the authoritative layer.

---

# 52. Authorization Object Ownership

Whenever an authenticated user accesses a resource, verify that they are authorized for that specific resource.

Do not rely only on:

```text
isAuthenticated()
```

For example:

```text
GET /api/projects/[id]
```

must verify that the user can access that particular project.

This prevents IDOR/BOLA vulnerabilities.

---

# 53. IDOR / BOLA Protection

Never assume that knowing a project ID grants access.

Bad:

```text
/api/admin/leads/123
```

→ automatically returns lead 123.

Correct:

```text
Authenticate
→ authorize
→ verify resource access
→ return resource
```

IDs should also preferably be unpredictable UUIDs rather than sequential sensitive identifiers.

---

# 54. Database Record Deletion

Destructive operations require stronger controls.

For critical records:

- Require authorization.
- Consider confirmation.
- Log the operation.
- Prefer soft deletion where appropriate.
- Maintain backups.

Do not permanently delete critical business records accidentally.

---

# 55. Backup Security

Database backups must be:

- Encrypted
- Access controlled
- Automatically generated
- Retained according to policy
- Tested through restoration procedures

Backups should not be publicly accessible.

---

# 56. Disaster Recovery

The production system should have a recovery strategy covering:

```text
Database failure
Storage failure
Application failure
Credential compromise
Deployment failure
Accidental deletion
Third-party outage
```

Recovery procedures should be documented.

---

# 57. Data Retention

Define retention periods for:

- Leads
- Contact submissions
- Uploaded files
- Activity logs
- Analytics data
- Deleted records
- Backups

Do not retain customer information indefinitely without a business or legal reason.

---

# 58. Privacy Policy

The production website must include a privacy policy explaining:

- What information is collected
- Why it is collected
- How it is used
- Where it is stored
- Who can access it
- Third-party services
- Data retention
- User rights
- Contact information
- Data deletion requests

The policy must accurately reflect the actual implementation.

---

# 59. Terms of Service

The platform should provide terms covering:

- Website usage
- Project requests
- Communication
- Intellectual property
- Project scope
- Payments
- Third-party services
- Liability
- Termination

Legal content should be reviewed appropriately before production use.

---

# 60. Security Testing

Before production, test:

### Authentication

- Invalid login
- Brute-force attempts
- Session expiration
- Logout
- Unauthorized access

### Authorization

- STAFF accessing ADMIN functionality
- Unauthenticated API requests
- Accessing another user's resources
- Manipulating IDs

### Input

- SQL injection
- XSS
- HTML injection
- Invalid JSON
- Oversized input
- Malformed URLs

### Uploads

- Wrong MIME type
- Dangerous extension
- Oversized files
- Malicious ZIP
- Path traversal
- Duplicate uploads

### API

- Rate limiting
- Missing fields
- Invalid fields
- Unexpected HTTP methods
- Replay requests
- Duplicate submissions

---

# 61. Security Testing Tools

Potential tools:

```text
npm audit
OWASP ZAP
Burp Suite
Playwright
ESLint security rules
Dependency scanning
GitHub Dependabot
```

Tools should supplement, not replace, manual security review.

---

# 62. OWASP Coverage

The application should be reviewed against the OWASP Top 10, including:

1. Broken Access Control
2. Cryptographic Failures
3. Injection
4. Insecure Design
5. Security Misconfiguration
6. Vulnerable Components
7. Authentication Failures
8. Software/Data Integrity Failures
9. Logging/Monitoring Failures
10. Server-Side Request Forgery

---

# 63. Production Security Checklist

Before launch:

### Authentication
- [ ] Admin authentication works.
- [ ] Secure cookies configured.
- [ ] Sessions expire appropriately.
- [ ] Logout invalidates sessions.
- [ ] Admin accounts protected.

### Authorization
- [ ] Admin routes protected.
- [ ] API routes protected.
- [ ] Role checks enforced server-side.
- [ ] Resource ownership checked.

### API
- [ ] Input validation.
- [ ] Rate limiting.
- [ ] Spam protection.
- [ ] Safe error responses.
- [ ] HTTP methods restricted.

### Files
- [ ] MIME validation.
- [ ] Extension validation.
- [ ] File size limits.
- [ ] File count limits.
- [ ] Secure storage.
- [ ] Random storage keys.
- [ ] Dangerous files rejected.

### Database
- [ ] Strong credentials.
- [ ] Restricted access.
- [ ] Parameterized queries.
- [ ] Backups enabled.
- [ ] Restore tested.

### Secrets
- [ ] No secrets in Git.
- [ ] `.env` excluded.
- [ ] Production secrets configured securely.
- [ ] Client cannot access private secrets.

### Web Security
- [ ] HTTPS enabled.
- [ ] Security headers configured.
- [ ] CSP reviewed.
- [ ] CORS restricted.
- [ ] Clickjacking protection enabled.

### Privacy
- [ ] Privacy policy published.
- [ ] Data collection minimized.
- [ ] Retention policy defined.
- [ ] Data deletion process defined.

### Monitoring
- [ ] Error logging.
- [ ] Authentication monitoring.
- [ ] API failure monitoring.
- [ ] Upload failure monitoring.
- [ ] Backup monitoring.

---

# 64. Security Incident Response

If a security incident occurs:

```text
Detect
↓
Contain
↓
Investigate
↓
Rotate compromised credentials
↓
Patch vulnerability
↓
Restore affected systems
↓
Verify security
↓
Document incident
↓
Notify affected parties where required
```

Potential incidents include:

- Credential leakage
- Unauthorized admin access
- Database exposure
- Malicious file upload
- API abuse
- Data leakage
- Compromised dependency

---

# 65. Security Principles

Xebure development must follow these principles:

### Never trust the client

The browser is untrusted.

### Validate