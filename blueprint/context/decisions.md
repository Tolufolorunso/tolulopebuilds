# Decisions

Recorded owner decisions that apply across features.

- [1-7] Compulsory design references: Every page and interface build must use reference images stored in `blueprint/reference/`. If a reference image for a target page or screen is missing from `blueprint/reference/`, stop and request it from the owner before building UI from prose alone.
- [1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.
- [1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.
- [1-7] Styling stack: Follow `TOLULOPEBUILDS_WEBSITE_GUIDE.md` strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.
- [4] Visual references for remaining Feature 4 public pages: Build `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, and `/terms` from our locked `blueprint/reference/design-system.png`, `blueprint/reference/home.png`, and approved `prototypes/` visual system using shared components.
- [4, 5] Contact form budget field: Do not put money or budget ranges on the public `/contact` enquiry form ("Dont put money").
- [4a, 5, 6, 7] Strict database boundary: Use CloudHike Postgres only for Enquiries, Admin Auth/Audit, and Published Projects. Public marketing pages, services, and public studio config must be static code/config with zero unnecessary DB calls on page load.
- [4a, 7] Imagery, favicon, and boilerplate cleanup: Provide high-quality, fast-loading optimized images in `public/images/` across the public site, use the Tolulopebuilds site logo for the favicon and app icons, and remove all default Next.js images/assets from the project.
- [4a] Motion & visual polish: Add smooth, professional animations across all public pages and enrich visual layout/capability showcases so the site feels polished and complete without inventing clients or metrics.
- [5, 6] Admin UI visual references: Build admin screens (`/admin/login`, `/admin/reset-password`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`) from our locked `blueprint/reference/design-system.png` tokens and shared reusable components.
- [7] Hosting platform: Netlify.
- [7] CloudHike production tier: CloudHike Free (may migrate to Supabase later).
- [7] Legal pages sign-off: Approved current `/privacy` and `/terms` copy for v1 launch.
- [7] Feature 7 priority: Complete Feature 7 on CloudHike Free with env-configured contact/social links before any Supabase migration or `/admin/settings` feature.
- [7] Deployment deferred: Complete Feature 7 locally with no external deployment for now.
- [8-13] Supabase project: Create a new Supabase project named `tolulopebuilds` in the `edtech` organization (`pnilzynkqufuzijdxesq`, region: `eu-west-1`) via Supabase MCP for now.
- [8] CloudHike data cutover: Start clean on Supabase Postgres and re-bootstrap only the owner account in Supabase Auth and `admin_users` (no test data carried over).
