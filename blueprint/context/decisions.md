# Decisions

Recorded owner decisions that apply across features.

- [1-10] Compulsory design references: Every page and interface build must use reference images stored in `blueprint/reference/`. If a reference image for a target page or screen is missing from `blueprint/reference/`, stop and request it from the owner before building UI from prose alone.
- [1-10] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.
- [1-10] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.
- [1-10] Styling stack: Follow `TOLULOPEBUILDS_WEBSITE_GUIDE.md` strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.
