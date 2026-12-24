# Design Reference Images

This folder holds the authoritative visual reference images for the **Tolulopebuilds** website and private admin dashboard.

## Compulsory build rule

Every page, section, and interface build must inspect and follow its reference image(s) stored in this folder, combined with the approved design tokens in `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 6.

- Do not invent layouts from prose descriptions alone when a reference image is missing.
- If the target page or screen has no reference image here yet, stop and ask the owner to add it before implementing the UI.
- Reuse shared layout, navigation, section, card, button, badge, form, table/list, and state components across all pages for strict visual and functional consistency.

## Suggested file naming

Name reference images after the route or shared UI area so agents can match them reliably:

### Public website
- `home.png` (or section-specific files like `home-hero.png`, `home-services.png`)
- `services.png`
- `service-detail.png`
- `solutions.png`
- `work.png`
- `project-detail.png`
- `about.png`
- `contact.png`
- `legal.png` (shared layout for `/privacy` and `/terms`)

### Private admin dashboard
- `admin-login.png`
- `admin-overview.png`
- `admin-enquiries.png`
- `admin-enquiry-detail.png`
- `admin-projects.png`
- `admin-services.png`
- `admin-settings.png`

### Shared components / design system (optional)
- `components-buttons-cards.png`
- `header-footer.png`
- `mobile-nav.png`

Add mobile, tablet, or desktop variants with a suffix when available (for example `home-desktop.png`, `home-mobile.png`).
