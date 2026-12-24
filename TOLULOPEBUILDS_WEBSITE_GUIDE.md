# Tolulopebuilds — Website Product, Design & Engineering Guide

> **Purpose:** This document is the source of truth for building the Tolulopebuilds business website. Antigravity must read this document before making implementation decisions. Follow it as a product specification, design system, architecture guide, and delivery checklist.
>
> **Brand:** Tolulopebuilds  
> **Positioning:** Founder-led digital solutions studio  
> **Tagline:** Building Digital Solutions That Move Businesses Forward  
> **Primary business goal:** Generate qualified enquiries and convert them into paid website, software, and AI automation projects.  
> **Primary CTA:** Start a Project  
> **Secondary CTA:** Explore Our Work

---

## 1. Product overview

Tolulopebuilds is a founder-led digital solutions studio that helps businesses and organisations use technology to improve how they work, serve customers, and grow.

The website must present Tolulopebuilds as a credible service business, not a personal developer portfolio, a generic AI landing page, or a software product marketplace.

The website has two connected experiences:

1. **Public marketing website:** explains what the studio does, who it serves, what problems it solves, demonstrates capability, and encourages visitors to make an enquiry.
2. **Private admin dashboard:** lets the owner securely sign in, review enquiries, manage their status, add internal notes, and maintain basic website content such as projects and services.

The public website must be useful even before the owner has many client case studies. Use clearly labelled concept projects and demo work. Never invent customers, testimonials, client logos, project outcomes, revenue figures, awards, or years of experience.

### 1.1 Business objectives

In priority order:

1. Generate qualified project enquiries.
2. Explain services in plain language and make it easy to understand what a client can buy.
3. Build trust through clear process, useful demonstrations, and honest project examples.
4. Give the owner a simple place to manage incoming leads.
5. Establish a foundation that can later support articles, downloadable resources, customer portals, and digital products without rebuilding the site.

### 1.2 Target audiences

The initial audience is broad, but the content should speak to recognisable customer groups:

- Small and medium-sized businesses that need a professional website or better business processes.
- Private schools and education providers that need websites, portals, or practical digital tools.
- NGOs and foundations that need a credible online presence, programme pages, forms, or internal tools.
- Startups, founders, consultants, and international businesses that need websites, MVPs, mobile apps, or AI-powered workflows.

Do not make the homepage sound as if Tolulopebuilds only serves one industry.

### 1.3 Core services

Use these as the initial service catalogue. The owner must be able to edit the wording later.

**A. Business Websites**
- Professional business websites.
- Landing pages and campaign pages.
- School, NGO, and organisation websites.
- Website redesigns and performance improvements.
- Contact, enquiry, and lead-capture forms.

**B. Website and Business Automation**
- Enquiry and lead-capture workflows.
- Form-to-email or form-to-dashboard workflows.
- Repetitive administrative task automation.
- Notifications and follow-up workflows.
- Integrations between business tools and websites.

**C. AI Solutions**
- AI chat assistants for customer enquiries.
- Knowledge-based assistants for business information.
- AI-assisted document and content workflows.
- Practical AI integrations into existing business processes.

**D. Web and Mobile Application Development**
- Custom web applications.
- Internal dashboards and portals.
- MVPs for startups and founders.
- Android and cross-platform mobile applications.
- API and backend development.

Do not promise that every service is available as an instant, fixed-price product. Invite the client to discuss the scope.

---

## 2. Brand voice and content rules

### 2.1 Voice

The writing should be:
- Clear, confident, practical, and professional.
- Human and straightforward.
- Focused on business outcomes rather than technology buzzwords.
- Easy for a non-technical business owner to understand.
- Concise without sounding empty or generic.

Use “we” for the studio where it reads naturally, but do not pretend there is a large team. The positioning is founder-led.

### 2.2 Avoid

Do not use:
- “We are revolutionising the future…”
- “Cutting-edge solutions for the digital age.”
- “Your one-stop solution.”
- “Unlock your potential.”
- Unsupported claims such as “trusted by 500+ businesses.”
- Fake testimonials, fake client logos, fake reviews, or fabricated case-study metrics.
- Excessive use of “AI-powered” in every heading.
- Technical jargon where a simple business explanation is better.

### 2.3 Suggested homepage message

**Eyebrow:** DIGITAL SOLUTIONS FOR AMBITIOUS BUSINESSES

**Headline:** We build digital solutions that move your business forward.

**Supporting text:** From professional websites to custom applications and practical AI automation, Tolulopebuilds helps businesses and organisations work smarter, serve people better, and grow with technology.

**Primary CTA:** Start a Project  
**Secondary CTA:** Explore Our Work

This is the starting copy. Improve it only if the meaning and positioning remain intact.

---

## 3. Information architecture and routes

Build the following routes with Next.js App Router.

### Public routes

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Communicate value and convert visitors |
| `/services` | Services | Explain the service catalogue |
| `/services/[slug]` | Service detail | Explain an individual service and its outcomes |
| `/solutions` | Solutions | Show how the studio supports different customer types |
| `/work` | Our Work | Show real work and clearly labelled concept demos |
| `/work/[slug]` | Project detail | Explain a project, challenge, solution, and deliverables |
| `/about` | About | Explain the studio, approach, and founder-led model |
| `/contact` | Contact / Start a Project | Collect project enquiries |
| `/privacy` | Privacy Policy | Explain how submitted information is handled |
| `/terms` | Terms | Basic website terms; do not invent legal guarantees |

### Admin routes

| Route | Page | Purpose |
|---|---|---|
| `/admin/login` | Admin sign-in | Private owner sign-in |
| `/admin` | Dashboard overview | Lead and activity summary |
| `/admin/enquiries` | Enquiries | View, search, filter, and manage enquiries |
| `/admin/enquiries/[id]` | Enquiry detail | Review a lead and update its status |
| `/admin/projects` | Projects | Manage public work entries |
| `/admin/services` | Services | Manage service descriptions and visibility |
| `/admin/settings` | Settings | Basic studio details and contact settings |

The admin area is not a public customer portal. Do not build public customer registration, public user profiles, or a multi-tenant SaaS system.

### Navigation

Desktop public navigation:
- Logo / Tolulopebuilds
- Services
- Solutions
- Our Work
- About
- Contact
- **Start a Project** button

Mobile navigation:
- Logo
- Menu button
- Accessible slide-over or dropdown navigation
- A clear Start a Project CTA

Footer:
- Short brand statement.
- Main navigation links.
- Service links.
- Contact email placeholder sourced from configuration.
- WhatsApp link only when a valid number is configured.
- Social links only when real URLs are configured.
- Privacy Policy and Terms.
- Current year generated dynamically.

Do not publish placeholder social links or a fake phone number.

---

## 4. Public website page specifications

### 4.1 Home page

The homepage should tell a clear story from top to bottom.

#### Section 1 — Header
- Sticky or fixed only if it remains visually light and does not consume too much screen space.
- Logo on the left.
- Main navigation in the middle/right.
- Primary CTA on desktop.
- Mobile menu with keyboard support and accessible labels.

#### Section 2 — Hero
- Strong headline and supporting copy.
- Primary CTA: Start a Project.
- Secondary CTA: Explore Our Work.
- A visual that communicates digital building: a carefully composed interface collage, product dashboard preview, website mockup, or abstract visual system.
- Avoid generic AI robot imagery, random stock photos, and meaningless 3D decorations.
- The hero must look intentional on mobile and desktop.

#### Section 3 — Trust / capability strip
Show concise capabilities, not fake client logos:
- Websites
- Web applications
- Mobile applications
- AI solutions
- Business automation

Do not label these as client partners or customers.

#### Section 4 — What we do
Introduce the four core service groups:
1. Business Websites
2. Website & Business Automation
3. AI Solutions
4. Web & Mobile Applications

Each card should contain:
- Service title.
- One or two sentences explaining the business value.
- A short list of example deliverables where useful.
- Link to the relevant service detail page.

#### Section 5 — Who we help
Four audience cards:
- Businesses
- Schools & Education
- NGOs & Foundations
- Startups & Founders

Each card should explain a real problem the audience may have and how Tolulopebuilds can help. Link to the relevant section on `/solutions`.

#### Section 6 — Selected work
- Display up to three featured projects.
- Use real projects only when supplied by the owner.
- Concept projects must carry a visible “Concept project” or “Demo project” label.
- Each card should include project name, category, short description, and image/preview.
- Link to `/work/[slug]`.

#### Section 7 — Why work with Tolulopebuilds
Use grounded points:
- Practical solutions built around the actual problem.
- Clear communication and project scope.
- Modern, maintainable technology.
- A direct line to the person responsible for delivery.
- Support beyond launch can be discussed.

Do not claim guaranteed results.

#### Section 8 — How we work
A simple four-step process:
1. **Discover** — Understand the business, users, and problem.
2. **Plan** — Agree on scope, deliverables, timeline, and cost.
3. **Build** — Design, develop, test, and review.
4. **Launch & Support** — Deploy, hand over, and discuss ongoing support.

#### Section 9 — CTA band
Headline: Have a project in mind?
Text: Tell us what you are trying to achieve. We will review the details and discuss the next step.
CTA: Start a Project.

#### Section 10 — Footer
Use the footer specification above.

### 4.2 Services page

Purpose: help a visitor understand the available services and identify the right starting point.

Include:
- Introductory headline and explanation.
- Four service categories.
- Deliverables and suitable use cases for each.
- A short “Not sure what you need?” CTA.
- Link to contact form.

Do not publish fixed prices yet. The owner can add pricing later after validating scope and demand.

### 4.3 Service detail pages

Use one reusable page template driven by service data.

Each page should include:
- Service name and concise outcome-led description.
- Problems this service solves.
- What can be delivered.
- Who it is suitable for.
- A simple delivery process.
- Related work, if available.
- FAQ only when useful.
- CTA to discuss a project.

### 4.4 Solutions page

Create sections for:
- Small and medium-sized businesses.
- Schools and education providers.
- NGOs and foundations.
- Startups, founders, and consultants.

For each audience:
- Describe common challenges without stereotyping.
- Give practical examples of solutions.
- Explain the likely business benefit.
- Link to relevant services.
- Add a CTA.

### 4.5 Our Work page

This page is important for trust, but honesty is more important than volume.

Project categories:
- Websites
- Web applications
- Mobile applications
- AI and automation

Each project card:
- Cover image or real screenshot.
- Project title.
- Category.
- Short summary.
- Project type: Client project / Concept project / Internal project.
- Link to detail page.

Project detail template:
- Project title and type label.
- Overview.
- The problem or opportunity.
- The approach.
- Key features/deliverables.
- Screenshots.
- Technology used, if relevant.
- Outcome only when known and supported.
- CTA.

Do not invent a client, client quote, business result, or performance statistic. If a project is a concept, say so clearly.

### 4.6 About page

Explain:
- What Tolulopebuilds is.
- The founder-led studio approach.
- The focus on practical websites, software, and AI solutions.
- The belief that technology should solve a clear problem.
- How projects are handled.

Do not fabricate a company history, team size, office address, certifications, or awards. The owner can supply additional biography details later.

### 4.7 Contact / Start a Project page

This is the main conversion page.

Intro:
“Tell us a little about your project. Share what you want to build or improve, and we’ll review your enquiry.”

Form fields:

| Field | Type | Required |
|---|---|---|
| Full name | Text | Yes |
| Work email | Email | Yes |
| Company / organisation | Text | No |
| Country | Text or select | Yes |
| Service needed | Select | Yes |
| Approximate budget | Select | No |
| Project description | Textarea | Yes |
| Desired timeline | Select or text | No |
| How did you hear about us? | Select | No |

Service options:
- Business website
- Website redesign
- Website and business automation
- AI assistant / chatbot
- Web application
- Mobile application
- Other / Not sure yet

Budget options should be editable and should not force the visitor to disclose a budget. Use sensible ranges only after the owner approves the exact currency/ranges. Support international visitors; do not assume every visitor uses naira.

Form behaviour:
- Client-side validation for usability.
- Server-side validation is mandatory.
- Show clear loading, success, and error states.
- Prevent double submissions.
- Include a hidden honeypot field for basic bot detection.
- Apply server-side rate limiting.
- Do not expose database credentials or Auth secrets.
- Save the enquiry to Postgres before attempting optional email notification.
- If email notification fails, the enquiry must still be saved.
- Show a clear success message after the database save succeeds.
- Do not display a success state if the save failed.

After successful submission:
“Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you.”

Add an optional WhatsApp contact link only if a real number is configured. The form remains the primary lead capture method.

---

## 5. Admin dashboard specification

### 5.1 Access model

This is a single-owner/private admin dashboard for the first release.

- No public sign-up page.
- No public admin registration.
- No public access to admin data.
- No admin credentials hardcoded in source code.
- Admin access must be granted explicitly.
- The server must verify both a valid CloudHike Auth session and an authorised admin identity before returning protected data or performing admin actions.

Use an `admin_users` table as an application-level allowlist. An authenticated CloudHike user is not automatically an administrator.

Suggested `admin_users` columns:
- `id` UUID primary key.
- `auth_user_id` TEXT unique, matching the user ID returned by CloudHike Auth.
- `email` CITEXT or TEXT unique.
- `display_name` TEXT nullable.
- `role` TEXT, initially `owner`.
- `is_active` BOOLEAN default true.
- `created_at` TIMESTAMPTZ.
- `updated_at` TIMESTAMPTZ.

Bootstrap the first owner securely:
1. Create the owner account using CloudHike's supported Auth flow or dashboard tooling.
2. Obtain the actual Auth user ID from the CloudHike Auth user list.
3. Insert that exact ID and email into `admin_users` through a controlled database migration/SQL operation.
4. Do not create a public endpoint that lets someone promote themselves to admin.
5. Do not put the Auth secret key in client code.

If CloudHike's Auth API or dashboard behaviour differs from the assumptions above, stop and consult its current documentation. Do not invent endpoints or SDK methods.

### 5.2 Login

- Email and password login.
- No public sign-up link.
- Show validation and authentication errors without exposing internal details.
- After login, the server sets the returned token in a secure HTTP-only cookie.
- Cookie settings:
  - `httpOnly: true`
  - `secure: true` in production
  - `sameSite: "lax"` or stricter where compatible
  - `path: "/"`
  - A deliberate expiry/max-age based on the session policy.
- The token must not be stored in `localStorage`, `sessionStorage`, or a JavaScript-readable cookie.
- On every protected server request, validate the session with CloudHike Auth and verify the user exists in `admin_users` with `is_active = true`.
- Sign-out must invalidate the CloudHike session where supported and clear the cookie.
- Implement password reset using the documented CloudHike Auth endpoints and a safe redirect URL.
- Never log passwords, tokens, cookies, or secret keys.

### 5.3 Dashboard overview

Display useful operational information:
- Total enquiries.
- New enquiries.
- In-progress enquiries.
- Closed/won enquiries.
- Recent enquiries.
- Enquiries by service, if enough data exists.

Do not show invented charts or meaningless metrics. Empty states should explain what will appear when enquiries arrive.

### 5.4 Enquiries list

Features:
- Table/list view.
- Search by name, email, company, or enquiry ID.
- Filter by status, service, and date range.
- Sort by newest/oldest.
- Pagination.
- Clear status labels.
- Responsive layout; on small screens use stacked cards rather than a cramped table.

Suggested statuses:
- `new`
- `reviewing`
- `contacted`
- `proposal_sent`
- `in_progress`
- `won`
- `lost`
- `archived`

### 5.5 Enquiry detail

Show:
- Contact name and email.
- Organisation.
- Country.
- Requested service.
- Budget range, if supplied.
- Project description.
- Timeline.
- Source.
- Submission date.
- Current status.
- Internal notes.
- Last updated date.

Actions:
- Change status.
- Add/edit internal notes.
- Copy email address.
- Open email client using a `mailto:` link.
- Open WhatsApp only if a valid phone number is available from a future optional phone field.
- Archive an enquiry.

Do not allow an admin to edit the original visitor-submitted description without a clear audit trail. Keep internal notes separate from submitted content.

### 5.6 Projects management

Admin can:
- Create a project.
- Edit a project.
- Set project slug.
- Set project category and project type.
- Add short and long descriptions.
- Add cover image URL.
- Add gallery image URLs.
- Set featured/unfeatured.
- Publish/unpublish.

Project type must be one of:
- `client`
- `concept`
- `internal`

The public site must display the type honestly.

### 5.7 Services management

Admin can:
- Edit service title and descriptions.
- Edit slug.
- Edit deliverables.
- Toggle visibility.
- Set display order.

Do not allow arbitrary HTML injection. Render content safely using structured fields or a trusted Markdown renderer with sanitisation.

### 5.8 Settings

Basic settings:
- Studio display name.
- Contact email.
- WhatsApp number in international format.
- Social profile URLs.
- Default meta title and description.

Secrets and environment variables must never be editable through this general settings screen.

---

## 6. Design system

The website should feel like a premium, modern digital studio: confident, clean, editorial, and technically capable.

Avoid the typical generic AI website aesthetic. Do not use excessive gradients, glowing blobs, random floating cards, neon colours, or stock photos of robots.

### 6.1 Design direction

**Visual keywords:**
- Modern
- Precise
- Premium
- Calm confidence
- Editorial
- Structured
- Human
- Technology-led, not technology-themed

Use a light public website as the default. The admin dashboard may use the same brand system with a slightly more functional application layout.

### 6.2 Colour tokens

Create central design tokens. Do not scatter raw hex values throughout components.

Approved starting palette:

| Token | Value | Usage |
|---|---|---|
| `--color-ink` | `#17152B` | Main headings and high-emphasis text |
| `--color-ink-soft` | `#39364F` | Secondary headings and body emphasis |
| `--color-muted` | `#6B687C` | Supporting text |
| `--color-paper` | `#FFFFFF` | Main page background |
| `--color-surface` | `#F7F6FB` | Soft section and card background |
| `--color-border` | `#E8E5F0` | Borders and dividers |
| `--color-primary` | `#6554D9` | Primary purple accent |
| `--color-primary-hover` | `#5140C4` | Hover/active purple |
| `--color-primary-soft` | `#F0EDFF` | Soft purple backgrounds |
| `--color-success` | `#067647` | Success state |
| `--color-warning` | `#B54708` | Warning state |
| `--color-danger` | `#B42318` | Error/destructive state |

These are the approved initial design tokens. Keep all tokens centralised in the theme files so the palette can be refined consistently later.

Colour rules:
- White and soft off-white must dominate the public website.
- Purple is the primary accent, not a background colour for every section.
- Use deep charcoal/navy for readable text.
- Use pale purple for subtle highlights, selected states, and supporting surfaces.
- Keep body text high contrast.
- Do not use colour alone to communicate status.
- Avoid gradients by default. If a gradient is used, keep it subtle, purposeful, and within the approved purple palette.

### 6.3 Typography

Use a clean, highly readable sans-serif family. Preferred options:
- `Inter` or `Manrope` for interface and body text.
- A restrained display style may use the same family with stronger weight rather than introducing several font families.

Typography scale (desktop starting point):
- Display: 56–64px, line-height 1.05–1.12.
- H1: 48–56px.
- H2: 36–44px.
- H3: 24–30px.
- H4: 20–22px.
- Body large: 18px / 1.65.
- Body: 16px / 1.6.
- Small: 14px / 1.5.
- Caption: 12–13px.

Mobile headings must scale down responsively. Avoid oversized headings that occupy the entire first screen.

### 6.4 Layout and spacing

Use a consistent spacing scale based on 4px:
- 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120.

Container:
- Max width approximately 1200–1280px.
- Desktop horizontal padding: 32px.
- Tablet: 24px.
- Mobile: 20px or 16px depending on viewport.
- Use a consistent grid and alignment system.

Section spacing:
- Desktop: approximately 88–120px vertical.
- Tablet: 64–88px.
- Mobile: 48–64px.

Cards:
- Border: 1px solid `--color-border`.
- Radius: 12–18px.
- Subtle shadow only when it adds depth.
- Consistent internal padding.
- Avoid putting every section inside a card.

Buttons:
- Primary: solid primary accent, white text.
- Secondary: white/transparent with visible border.
- Text button: for low-emphasis actions.
- Consistent height, radius, spacing, focus and hover states.
- Minimum touch target around 44px.

### 6.5 Responsive behaviour

Design mobile-first and verify at:
- 360px
- 390px
- 768px
- 1024px
- 1440px

Requirements:
- No horizontal overflow.
- No tiny text.
- No clipped buttons.
- Navigation works with keyboard and touch.
- Cards stack cleanly.
- Forms remain easy to complete.
- Dashboard tables become mobile cards or use a deliberate responsive pattern.
- Images use appropriate aspect ratios and do not cause layout shift.

### 6.6 Motion

Use restrained motion:
- Short transitions for hover/focus.
- Small entrance transitions only where they improve hierarchy.
- No constant animation.
- Respect `prefers-reduced-motion`.
- Do not make the page depend on animation to reveal essential information.

### 6.7 Accessibility

Target WCAG 2.2 AA where practical:
- Semantic HTML.
- Correct heading hierarchy.
- Visible keyboard focus.
- Proper form labels and error messages.
- Sufficient contrast.
- Alt text for meaningful images.
- Decorative images use empty alt text.
- Buttons have accessible names.
- Dialogs and mobile navigation support keyboard interaction.
- Status indicators include text, not colour alone.

---

## 7. Technical architecture

### 7.1 Required stack

Use:
- Next.js App Router.
- TypeScript with strict mode.
- React.
- Material UI (MUI) for accessible interface primitives where useful.
- Custom CSS / CSS Modules / theme tokens for the visual design.
- CloudHike Postgres for application data.
- CloudHike Auth for admin authentication.
- Drizzle ORM with `pg`/node-postgres, unless the existing project already has a sound database layer.
- Zod for server-side input validation.
- React Hook Form may be used for complex forms if useful.
- GitHub for version control.
- Netlify or another approved Next.js-compatible host for deployment, after verifying current runtime compatibility and plan terms.

**Do not use Tailwind CSS.**

Do not introduce Supabase, Firebase, Prisma, or another backend/auth provider. CloudHike is the chosen backend platform for this project unless the owner explicitly changes that decision.

### 7.2 Architectural principles

- Use Server Components by default.
- Use Client Components only for interactions that require browser state.
- Keep database access on the server.
- Keep CloudHike Auth secret key on the server.
- Put business logic in reusable server-side modules, not directly inside UI components.
- Use Next.js Route Handlers for form submission and admin mutations where appropriate.
- Validate every untrusted input on the server.
- Use parameterised SQL / ORM queries.
- Use database migrations for schema changes.
- Do not run destructive schema operations against production.
- Keep components small and responsibilities clear.
- Avoid premature abstraction and unnecessary packages.

### 7.3 Suggested folder structure

Adapt to the generated Next.js project, but keep clear separation:

```text
src/
  app/
    (public)/
      page.tsx
      services/
        page.tsx
        [slug]/
          page.tsx
      solutions/
        page.tsx
      work/
        page.tsx
        [slug]/
          page.tsx
      about/
        page.tsx
      contact/
        page.tsx
      privacy/
        page.tsx
      terms/
        page.tsx
    admin/
      login/
        page.tsx
      (protected)/
        layout.tsx
        page.tsx
        enquiries/
          page.tsx
          [id]/
            page.tsx
        projects/
          page.tsx
        services/
          page.tsx
        settings/
          page.tsx
    api/
      contact/
        route.ts
      auth/
        login/
          route.ts
        logout/
          route.ts
        session/
          route.ts
      admin/
        enquiries/
          route.ts
          [id]/
            route.ts
        projects/
          route.ts
        services/
          route.ts
  components/
    layout/
    navigation/
    sections/
    forms/
    ui/
    admin/
  lib/
    auth/
    db/
    validation/
    security/
    email/
    utils/
  theme/
    tokens.css
    theme.ts
  data/
    services.ts
    projects.ts
drizzle/
  migrations/
```

This is a guide, not a requirement to create empty folders. Create files when they are needed.

---

## 8. CloudHike integration requirements

Official documentation:
- Quick start: https://cloudhike.dev/docs/quick-start
- Postgres: https://cloudhike.dev/docs/postgres
- Auth: https://cloudhike.dev/docs/auth
- Environment variables: https://cloudhike.dev/docs/environment
- Build with AI: https://cloudhike.dev/docs/build-with-ai

Read the current documentation before implementation. Do not guess SDKs, endpoints, request formats, or environment variable names.

### 8.1 Services to deploy

For the initial website:
1. Postgres — required.
2. Auth — required for private admin access.
3. Storage — optional for the first release; useful later for project images and media uploads.

Redis is not required initially. Do not deploy Redis unless a real rate-limiting, queue, or caching need justifies it.

### 8.2 Environment variables

CloudHike quick start currently documents these variables:

```env
DATABASE_URL=
AUTH_URL=
AUTH_PUBLISHABLE_KEY=
AUTH_SECRET_KEY=
```

Optional future storage variables:

```env
S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
```

Rules:
- Keep `.env.local` out of Git.
- Add `.env*` to `.gitignore`, while retaining safe example files such as `.env.example`.
- Never print secrets in terminal output, logs, screenshots, AI chat, or documentation.
- Never prefix secret variables with `NEXT_PUBLIC_`.
- Only `AUTH_URL` and `AUTH_PUBLISHABLE_KEY` are documented as safe for browser use. Prefer to call Auth through server routes anyway.
- `DATABASE_URL` and `AUTH_SECRET_KEY` are server-only.
- Do not put real values in this Markdown file or commit them.

### 8.3 Postgres connection

Use a small connection pool. CloudHike recommends a pool of approximately 3–5 connections and reusing it across development hot reloads.

Example pattern (adapt to the installed driver and ORM):

```ts
import { Pool } from "pg";

const globalForDb = globalThis as unknown as {
  pool?: Pool;
};

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

export { pool };
```

If using Drizzle, initialise it once using this shared pool. Do not create a new pool for every request.

Use `DATABASE_URL` for normal application queries. Use `DIRECT_URL` for migrations only if CloudHike supplies it and the migration tool requires a direct connection.

### 8.4 CloudHike Auth integration

Use the documented HTTP API unless CloudHike publishes a supported SDK that is clearly appropriate.

Documented endpoints include:
- `POST {AUTH_URL}/sign-in/email`
- `GET {AUTH_URL}/get-session`
- `POST {AUTH_URL}/sign-out`
- `POST {AUTH_URL}/request-password-reset`
- `POST {AUTH_URL}/reset-password`

Every request uses the documented `x-api-key` header. Use `AUTH_PUBLISHABLE_KEY` for normal user authentication calls. Use `AUTH_SECRET_KEY` only for documented admin operations from server code.

Important:
- CloudHike Auth returns a token and user on successful sign-in.
- Our Next.js server must set the token in an HTTP-only cookie.
- The browser must not store the token in localStorage.
- On each protected request, call CloudHike's session endpoint from server code and check the admin allowlist.
- Do not trust a client-side “isAdmin” flag.
- Do not assume CloudHike user metadata automatically grants admin access.
- Do not build an undocumented admin endpoint.

### 8.5 CloudHike availability considerations

CloudHike documentation currently says Free Postgres databases can stop after six hours without connections. It also notes that Auth using the project database may return an unavailable response while that database is asleep.

Before production launch:
- Confirm the selected CloudHike plan's current sleep/availability behaviour.
- Confirm whether Auth is using the project database or managed Auth storage.
- Understand what happens to the contact form and admin login when Postgres is stopped.
- Test database wake-up and recovery behaviour.
- Decide whether the production workload requires a paid/always-on database configuration.
- Do not claim the website is production-ready if the public enquiry form can silently fail or require manual intervention.
- Display a friendly error if the database is temporarily unavailable. Never lose a form submission silently.

Do not build a fake keep-alive ping or an uncontrolled cron job to bypass a provider's plan limits.

---

## 9. Database design

Use UUID primary keys and `TIMESTAMPTZ` timestamps. Add indexes for fields used in filtering and sorting. Use migrations.

### 9.1 `enquiries`

Suggested columns:

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `full_name` | TEXT | Required |
| `email` | CITEXT or TEXT | Required; normalise for search |
| `company` | TEXT | Nullable |
| `country` | TEXT | Required |
| `service` | TEXT | Required |
| `budget_range` | TEXT | Nullable |
| `project_description` | TEXT | Required |
| `timeline` | TEXT | Nullable |
| `referral_source` | TEXT | Nullable |
| `status` | TEXT | Default `new` |
| `admin_notes` | TEXT | Nullable; never public |
| `created_at` | TIMESTAMPTZ | Default now |
| `updated_at` | TIMESTAMPTZ | Default now |
| `archived_at` | TIMESTAMPTZ | Nullable |

Add constraints for allowed statuses. Add indexes on `created_at`, `status`, `service`, and email as appropriate.

Do not store passwords, payment card details, or unnecessary sensitive personal data in enquiries.

### 9.2 `admin_users`

Columns:
- `id` UUID primary key.
- `auth_user_id` TEXT unique not null.
- `email` TEXT unique not null.
- `display_name` TEXT nullable.
- `role` TEXT not null default `owner`.
- `is_active` BOOLEAN not null default true.
- `created_at` TIMESTAMPTZ not null default now().
- `updated_at` TIMESTAMPTZ not null default now().

Only the owner or a properly authorised admin process can change this table. No public route can write to it.

### 9.3 `projects`

Columns:
- `id` UUID primary key.
- `title` TEXT not null.
- `slug` TEXT unique not null.
- `summary` TEXT not null.
- `description` TEXT nullable.
- `category` TEXT not null.
- `project_type` TEXT not null (`client`, `concept`, `internal`).
- `cover_image_url` TEXT nullable.
- `gallery` JSONB or a related project-images table.
- `technologies` TEXT[] or JSONB.
- `is_featured` BOOLEAN not null default false.
- `is_published` BOOLEAN not null default false.
- `display_order` INTEGER not null default 0.
- `created_at` TIMESTAMPTZ.
- `updated_at` TIMESTAMPTZ.

### 9.4 `services`

Columns:
- `id` UUID primary key.
- `title` TEXT not null.
- `slug` TEXT unique not null.
- `short_description` TEXT not null.
- `description` TEXT nullable.
- `deliverables` JSONB or structured related table.
- `is_visible` BOOLEAN not null default true.
- `display_order` INTEGER not null default 0.
- `created_at` TIMESTAMPTZ.
- `updated_at` TIMESTAMPTZ.

### 9.5 `audit_events` (recommended)

Record important admin actions:
- `id` UUID.
- `admin_user_id` UUID.
- `entity_type` TEXT.
- `entity_id` UUID.
- `action` TEXT.
- `metadata` JSONB with non-sensitive change details.
- `created_at` TIMESTAMPTZ.

Do not store passwords, tokens, session cookies, or secret values in audit metadata.

### 9.6 Data access rules

- Public visitors can create an enquiry through the validated contact endpoint.
- Public visitors can read only published projects and visible services.
- Public visitors cannot list, search, update, or delete enquiries.
- Admin reads and writes require server-side session validation plus an active `admin_users` record.
- Admin notes must never be included in public API responses.
- Use explicit select fields rather than returning entire database rows by default.
- Do not expose raw database errors to visitors.

---

## 10. API and server actions

Suggested endpoints:

| Method | Route | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/contact` | Public, rate-limited | Validate and save enquiry |
| `POST` | `/api/auth/login` | Public, rate-limited | Sign in and set HTTP-only cookie |
| `POST` | `/api/auth/logout` | Authenticated | Sign out and clear cookie |
| `GET` | `/api/auth/session` | Cookie | Return safe session/admin state |
| `GET` | `/api/admin/enquiries` | Admin | List/search/filter enquiries |
| `GET` | `/api/admin/enquiries/[id]` | Admin | Get enquiry detail |
| `PATCH` | `/api/admin/enquiries/[id]` | Admin | Update status and internal notes |
| `GET` | `/api/admin/projects` | Admin | List projects |
| `POST` | `/api/admin/projects` | Admin | Create project |
| `PATCH` | `/api/admin/projects/[id]` | Admin | Update project |
| `GET` | `/api/admin/services` | Admin | List services |
| `PATCH` | `/api/admin/services/[id]` | Admin | Update service |

Do not implement endpoints that are not needed. Keep route handlers thin and call reusable service functions.

### Contact endpoint requirements

1. Parse request body safely.
2. Validate using Zod.
3. Reject invalid or oversized input.
4. Check honeypot field.
5. Apply rate limiting.
6. Normalise email and trim text.
7. Insert enquiry using parameterised query/ORM.
8. Return a safe success response.
9. Trigger optional notification after successful persistence.
10. If notification fails, log a redacted error and keep the saved enquiry.
11. Return a friendly temporary-unavailable response if the database cannot be reached.

### Admin endpoint requirements

Every admin endpoint must independently verify the session and admin allowlist. Protecting the page layout alone is not enough.

Use pagination and a maximum page size. Do not let a user request unlimited rows.

---

## 11. Email and notifications

Email is a secondary notification channel, not the source of truth.

For the first release:
- Store enquiries in Postgres.
- The owner can review them in the dashboard.
- Email notifications can be added after a verified sending domain and provider configuration are available.

If an email provider is added:
- Keep API keys server-side.
- Send a notification to the owner's configured email after an enquiry is saved.
- Never send the entire enquiry to an untrusted address.
- Escape user-submitted content in email templates.
- Handle provider failure without undoing the database insert.
- Do not claim email delivery if the provider call failed.

Do not hardcode a sender address or owner's email. Use environment variables.

---

## 12. Security requirements

Security is part of the feature, not a later polish task.

- HTTPS in production.
- Secrets only in server environment variables.
- `.env.local` ignored by Git.
- No secret values in source code or logs.
- HTTP-only session cookie.
- Secure cookie in production.
- SameSite cookie policy.
- Server-side session validation.
- Server-side admin allowlist.
- Server-side validation for every mutation.
- Parameterised database queries.
- Rate limiting for login and public contact submission.
- Honeypot field for basic spam reduction.
- Request body size limits.
- Safe error messages.
- Avoid open redirects in authentication callbacks and password reset.
- Restrict admin mutations to appropriate HTTP methods.
- Use CSRF protection/origin checks for cookie-authenticated state-changing requests.
- Do not rely only on middleware for authorisation.
- Do not expose admin notes or private enquiry fields in public responses.
- Do not allow uploaded files until file type, size, access, and storage policies are defined.
- Add security headers where compatible with the deployment platform.
- Keep dependencies updated and review package advisories.

Do not implement custom cryptography or roll your own password storage. CloudHike Auth owns password authentication.

---

## 13. SEO, performance, and analytics

### SEO

- Unique title and meta description per public page.
- Correct canonical URLs once the real domain is configured.
- Open Graph and social sharing metadata.
- `sitemap.xml`.
- `robots.txt`.
- Semantic page headings.
- Descriptive image alt text.
- Clean slugs.
- Structured data only when accurate.
- Noindex admin and login pages.
- Do not expose private dashboard URLs in the sitemap.

Initial homepage title:
`Tolulopebuilds | Websites, Software & AI Solutions`

Initial description:
`Tolulopebuilds builds professional websites, custom applications, and practical AI solutions that help businesses and organisations move forward.`

### Performance

- Optimise images and use responsive image sizes.
- Avoid large autoplay video backgrounds.
- Avoid unnecessary client-side JavaScript.
- Use Server Components by default.
- Lazy-load below-the-fold media where appropriate.
- Prevent layout shifts.
- Use sensible caching for public content.
- Do not cache private admin responses publicly.
- Test mobile performance on a modest connection.

### Analytics

Do not add invasive tracking by default. If analytics is introduced:
- Use a privacy-conscious provider.
- Collect only what is needed.
- Update the privacy policy.
- Do not track form field contents.

---

## 14. Content and media requirements

Use real, relevant visuals:
- Website and dashboard mockups.
- Real screenshots of projects.
- Clean abstract diagrams of workflows.
- Product interface previews.

Avoid:
- Random stock photos of office meetings.
- Robot heads and glowing AI brains.
- Fake client logos.
- Screenshots that reveal real client information.
- AI-generated text inside interface mockups that looks like real client data.

If using demo content, label it as demo or concept content.

Create a reusable image component or use Next.js Image correctly. Store image assets in a clear `/public/images/` structure initially. CloudHike Storage can be introduced when admin-managed uploads become necessary.

---

## 15. Empty states and interface states

Every data-driven interface must include:
- Loading state.
- Empty state.
- Error state.
- Success state.
- Disabled state where appropriate.

Examples:
- No enquiries: “No enquiries yet. New project enquiries will appear here.”
- No projects: “No projects have been published yet.”
- Failed load: “We couldn’t load this information. Please try again.”
- Contact saved: “Your enquiry has been received.”

Do not use fake data to make the dashboard look populated. Development seed data must be clearly marked and must never be deployed as real enquiries.

---

## 16. Testing and quality assurance

### Functional tests

Public:
- Navigation works.
- All CTAs point to the correct destinations.
- Contact form validates required fields.
- Contact form rejects invalid email.
- Contact form rejects oversized input.
- Contact form handles repeated submission.
- Successful enquiry appears in Postgres.
- Database failure shows a clear error and does not show false success.
- Published projects appear publicly; drafts do not.
- Hidden services do not appear publicly.

Authentication:
- Valid owner can sign in.
- Invalid credentials are rejected.
- Token is stored only in HTTP-only cookie.
- User can sign out.
- Expired/invalid session is rejected.
- Authenticated non-admin is denied.
- Inactive admin is denied.
- Direct access to protected routes is denied when signed out.
- Admin API requests are denied without a valid admin session.

Dashboard:
- Enquiries list loads.
- Search, filters, sorting, and pagination work.
- Status updates persist.
- Notes persist and remain private.
- Projects can be created/edited/published.
- Services can be edited/hidden.
- Mobile layout remains usable.

### Security tests

- Search built files and client bundles for secret key exposure.
- Confirm `DATABASE_URL` is not exposed to the browser.
- Confirm `AUTH_SECRET_KEY` is not exposed to the browser.
- Attempt unauthorised API requests.
- Attempt admin access with a normal authenticated user.
- Test origin/CSRF protections for mutations.
- Confirm public API responses never contain admin notes.

### Visual QA

Check:
- 360px mobile.
- 390px mobile.
- 768px tablet.
- 1024px laptop.
- 1440px desktop.

Review:
- Typography.
- Spacing.
- Alignment.
- Button consistency.
- Contrast.
- Image cropping.
- Mobile menu.
- Form usability.
- Admin responsive layout.
- Empty/loading/error states.

Do not declare a feature complete just because it compiles. Test the actual user flow.

---

## 17. Deployment and environment setup

### Environments

Use:
- Local development.
- Preview deployment.
- Production deployment.

Use separate environment values and databases for preview and production where practical. Never point preview deployments at production data by accident.

### Required deployment variables

```env
DATABASE_URL=
AUTH_URL=
AUTH_PUBLISHABLE_KEY=
AUTH_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=
ADMIN_CONTACT_EMAIL=
WHATSAPP_NUMBER=
```

Only expose values that are genuinely public. `NEXT_PUBLIC_SITE_URL` is a public site URL, not a secret. `ADMIN_CONTACT_EMAIL` and `WHATSAPP_NUMBER` should be handled server-side unless deliberately needed by a public component. If a value must be public, expose only that specific value.

Optional email variables should be added only when an email provider is selected.

### Deployment checklist

- Production build succeeds.
- Database migrations have been applied safely.
- Owner admin record exists.
- Production environment variables are configured.
- Auth allowed return URLs include the production domain.
- HTTPS works.
- Contact form is tested end to end.
- Admin login and protected routes are tested.
- No secrets are committed.
- Sitemap and robots are correct.
- Admin routes are noindex.
- Error monitoring is configured if available.
- Database backup and restore process is understood.
- CloudHike database sleep/availability behaviour has been checked against the selected plan.
- Custom domain is connected when purchased.
- DNS and canonical URLs are updated after domain connection.

Do not assume a successful build means a successful production deployment.

---

## 18. Implementation phases

Antigravity must work in phases. Do not attempt to generate the entire application in one uncontrolled pass.

### Phase 0 — Inspect and plan

- Inspect the existing repository.
- Identify framework version and current dependencies.
- Confirm whether a Next.js app already exists.
- Read this guide.
- Read the CloudHike documentation.
- Present an implementation plan and any assumptions.
- Identify decisions that require owner input.
- Do not overwrite existing work.

**Deliverable:** short architecture plan, route map, component plan, database schema proposal, and implementation sequence.

### Phase 1 — Foundation and design system

- Set up app structure.
- Configure fonts.
- Create colour, spacing, typography, radius, shadow, and breakpoint tokens.
- Configure MUI theme.
- Build shared header, footer, buttons, containers, cards, and form controls.
- Build responsive navigation.
- Create reusable page layouts.

**Acceptance:** the design system is consistent and responsive before building every page.

### Phase 2 — Public website

Build:
- Home.
- Services.
- Service detail template.
- Solutions.
- Our Work.
- Project detail template.
- About.
- Contact.
- Privacy and Terms placeholders for owner review.

Use structured local content initially where appropriate. Do not invent client proof.

**Acceptance:** all public routes work, look consistent, and are responsive.

### Phase 3 — CloudHike database

- Deploy Postgres.
- Configure environment variables safely.
- Install/configure `pg` and Drizzle if selected.
- Create shared connection pool.
- Create migrations for the agreed schema.
- Test connection and basic queries.
- Add indexes and constraints.
- Verify backup/restore process.

**Acceptance:** application can save and retrieve test records without exposing secrets.

### Phase 4 — Contact form

- Create Zod schema.
- Build contact endpoint.
- Add honeypot and rate limiting.
- Save enquiries to Postgres.
- Add success/error states.
- Test invalid input, repeated submissions, and database failure.

**Acceptance:** a real visitor can submit an enquiry and the owner can find it in the database.

### Phase 5 — Admin authentication

- Deploy CloudHike Auth.
- Implement server-side login route.
- Set HTTP-only cookie.
- Implement server-side session validation.
- Create admin allowlist.
- Bootstrap the owner securely.
- Protect all admin pages and API endpoints.
- Implement logout and password reset.

**Acceptance:** only an active allowlisted admin can access dashboard data.

### Phase 6 — Admin dashboard

Build:
- Overview.
- Enquiries list.
- Enquiry detail.
- Status management.
- Internal notes.
- Projects management.
- Services management.
- Settings.

**Acceptance:** owner can manage enquiries and public content without editing source code.

### Phase 7 — Production readiness

- Run functional, security, and visual QA.
- Fix accessibility issues.
- Test mobile performance.
- Configure production environment.
- Verify CloudHike availability and plan constraints.
- Deploy.
- Test live contact submission and admin sign-in.
- Document backup and recovery.

**Acceptance:** production website works end to end and no critical security or data-loss issue remains.

---

## 19. Scope boundaries for version 1

Do not build these unless the owner explicitly approves them:
- Customer registration or customer portal.
- Online payments.
- Subscription billing.
- Complex CRM pipelines.
- Multi-tenant organisations.
- AI chatbot on the public website.
- Blog/CMS with rich text editor.
- Newsletter platform.
- Live chat.
- File uploads from public visitors.
- Complex role/permission hierarchy.
- Mobile app.
- Automated proposal generation.

The first version should do a few things very well: explain the studio, show credible work, collect enquiries, and let the owner manage those enquiries.

---

## 20. Antigravity working rules

These rules are mandatory.

1. Read this document fully before implementation.
2. Read the current CloudHike docs before integrating Postgres or Auth.
3. Do not invent CloudHike endpoints, SDKs, environment variables, or features.
4. Do not use Tailwind.
5. Do not introduce Supabase or Firebase.
6. Do not expose secrets in client code.
7. Do not create public admin registration.
8. Do not trust client-side role flags.
9. Do not fabricate testimonials, client names, metrics, or portfolio work.
10. Do not silently replace working code or delete existing files.
11. Before adding a dependency, explain why it is needed and prefer the smallest suitable option.
12. Use migrations; do not make undocumented production schema changes.
13. Build and test one phase at a time.
14. After each phase, report:
    - What was implemented.
    - Files created/changed.
    - Commands run.
    - Tests performed and their results.
    - Known issues.
    - What needs owner approval.
15. If a requirement conflicts with CloudHike's current documentation, stop and explain the conflict instead of guessing.
16. If a design choice is not specified, follow the design system in this guide and keep the implementation consistent.
17. Preserve a clean, maintainable codebase. Avoid unnecessary abstraction and oversized components.
18. Never claim a feature is complete without testing its real user flow.

---

## 21. Definition of done

The first production release is complete only when:

- [ ] Public website routes are complete.
- [ ] Visual system is consistent across all pages.
- [ ] Website is responsive on mobile, tablet, and desktop.
- [ ] Services and audience solutions are clear.
- [ ] Work page uses honest project labels.
- [ ] Contact form validates and saves enquiries.
- [ ] Contact form handles database/email failures safely.
- [ ] CloudHike Postgres is connected through server-side code.
- [ ] CloudHike Auth is connected through server-side routes.
- [ ] Owner account is explicitly allowlisted.
- [ ] Session token is stored in an HTTP-only cookie.
- [ ] All admin pages and APIs enforce server-side authorisation.
- [ ] Admin can view and manage enquiries.
- [ ] Admin can manage projects and services.
- [ ] Secrets are absent from Git and browser bundles.
- [ ] Security and responsive QA have been completed.
- [ ] Production deployment works.
- [ ] Live enquiry submission has been tested.
- [ ] Live admin login has been tested.
- [ ] CloudHike plan limits and database availability behaviour are understood.

---

## 22. First instruction to Antigravity

Start with **Phase 0 only**.

### Approved visual direction

The design direction has already been decided:
- Light and premium.
- White/off-white backgrounds.
- Deep charcoal/navy typography.
- Purple primary accent (`#6554D9`).
- Stripe-level clarity, Linear-level visual discipline, and Framer-level presentation quality.
- The same light-and-purple design system across the public website and admin dashboard.

Do not ask the owner to choose between light and dark or between accent colours again. Do not create a dark-first website. You may propose small refinements to the approved tokens, but explain the reason and get approval before changing the primary direction.

Read this entire `TOLULOPEBUILDS_WEBSITE_GUIDE.md` and inspect the existing repository. Then read the current CloudHike documentation:

- https://cloudhike.dev/docs/quick-start
- https://cloudhike.dev/docs/postgres
- https://cloudhike.dev/docs/auth
- https://cloudhike.dev/docs/environment

Return:
1. Your understanding of the product and business goal.
2. The proposed architecture.
3. The complete route map.
4. The design system and reusable component plan.
5. The proposed database schema and relationships.
6. The CloudHike Auth flow, including the HTTP-only cookie and admin allowlist.
7. Security risks and CloudHike free-plan availability considerations.
8. A phased implementation plan with acceptance criteria.

**Do not start coding until this plan has been reviewed and approved.** Do not request or print secret values in chat. If credentials are needed later, read them from the local environment file without displaying them.


## 23. Additional UI/UX implementation instruction

Use this directive alongside the rest of this guide:

Act as a senior product designer, UI/UX designer, and frontend design engineer. Build a premium, light-first digital studio website for Tolulopebuilds using the approved purple accent design system.

Before implementing all pages:
1. Inspect the approved visual direction in Section 6.
2. Study the reference sites listed below for design quality, not for copying:
   - https://linear.app/
   - https://stripe.com/
   - https://www.framer.com/
   - https://webflow.com/
   - https://land-book.com/
3. Present a concise visual implementation plan showing the homepage composition, typography, spacing, colour usage, navigation, and reusable components.
4. Build the homepage first.
5. Run the homepage and inspect the actual rendered page at mobile, tablet, and desktop widths.
6. Refine visual hierarchy, spacing, alignment, typography, contrast, imagery, and interaction states before moving on.
7. Reuse the approved design system consistently across every public page and the admin dashboard.

Design requirements:
- Light-first, white/off-white surfaces.
- Purple is the main accent; do not overuse it.
- Clear, readable typography and generous but controlled whitespace.
- Strong visual hierarchy and consistent alignment.
- Realistic product/interface previews and purposeful visuals.
- Accessible focus states, labels, contrast, and touch targets.
- Responsive layouts designed deliberately for mobile and desktop.
- Subtle, purposeful motion only; respect reduced-motion preferences.
- No generic AI landing-page look, excessive gradients, neon, glowing blobs, random floating elements, or dark-first styling.

Use MUI for accessible primitives and customise it to match the approved design system. Do not use Tailwind CSS.

Do not implement the remaining pages until the homepage has been visually reviewed and approved. Do not claim the UI is complete based only on successful compilation; inspect and test the rendered experience.
