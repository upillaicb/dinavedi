# Bilingual News Publishing Platform — Development Plan

A single-edition newspaper that publishes both English and Malayalam articles side by side, with a reader site styled after The Washington Post / The New York Times, and a simple but capable editorial app.

---

## 1. Goals

| Area | Goal |
|---|---|
| Reader app | Feels like a newspaper: masthead, dense multi-column front page, serif type, clear section hierarchy, quick loading, readable on phones. |
| Editorial app | Simple enough for a reporter to file a story in minutes, with what editors need: workflow, scheduling, front-page curation, breaking news alerts, live blogs. |
| Bilingual | One edition, one front page. Each article is written in English **or** Malayalam, and both kinds appear together in the same sections and layouts. |
| Performance & SEO | Lighthouse ≥ 90 on mobile, Core Web Vitals in the green, Google News / Discover ready. |

---

## 2. Architecture

Development starts **locally**. Production will run on **Vercel**, so every part is chosen to work in a serverless setup (no long-running servers of our own).

```
                    ┌──────────────────────────┐
  Readers ─Vercel─▶ │  Reader App (Next.js)    │──┐
          Edge CDN  │  SSR + ISR, mixed EN/ML  │  │  Payload Local API / REST
                    └──────────────────────────┘  │
                                                  ▼
                    ┌──────────────────────────┐   ┌──────────────────┐
  Editors ────────▶ │  Editorial App + CMS API │──▶│ PostgreSQL       │
                    │  (Payload CMS on Next.js)│   │ (Neon in prod)   │
                    └──────────┬───────────────┘   └──────────────────┘
                               │ events            ┌──────────────────┐
                               ▼                   │ Media storage    │
                    ┌──────────────────────────┐   │ (Vercel Blob)    │
                    │ Background jobs (Inngest)│   └──────────────────┘
                    │ alerts, newsletters,     │──▶ Web Push (browsers)
                    │ search indexing, cache   │──▶ Email (Resend/Postmark)
                    │ revalidation             │──▶ Search (Typesense)
                    └──────────────────────────┘──▶ ISR revalidate on publish
```

### Recommended stack

| Layer | Local development | Production (Vercel) | Why |
|---|---|---|---|
| Monorepo | pnpm + Turborepo | Same; each app is a separate Vercel project | Reader, editorial and shared packages in one repo. |
| Reader frontend | Next.js (App Router), TypeScript, Tailwind CSS | Vercel | SSR/ISR for SEO and speed. Each article's language is set on the page and on every story card, not in the URL. |
| CMS / Editorial | Payload CMS 3 (runs inside Next.js) | Vercel | Drafts, versions, scheduled publish, role-based access, live preview, rich-text editor (Lexical), media library. Saves months compared with building a CMS. Language is an ordinary field on each article. |
| Database | PostgreSQL in Docker | Neon Postgres (Vercel Marketplace) | Relational content model. Serverless-friendly connection pooling in production. |
| Background jobs | Inngest dev server | Inngest (Vercel integration) | Vercel has no long-running worker process. Inngest runs alert fan-out, newsletters and indexing as retryable steps inside Vercel functions. |
| Search | Typesense in Docker | Typesense Cloud | Simple hosted option. Malayalam is space-separated, so it indexes well once text is normalized (chillu characters) before indexing. |
| Media | Local disk | Vercel Blob + Next.js image optimization | Payload has an official Vercel Blob storage adapter. Responsive crops, WebP/AVIF. |
| Push | Web Push (VAPID) | Same | Breaking news alerts in the browser, including on phones (Android, and iOS when the site is added to the home screen). No native apps are planned. |
| Breaking banner updates | Polling | Browsers poll a small edge-cached `/api/alerts/current` endpoint every ~20 s | Long-lived connections are a poor fit for serverless functions. Cached polling is cheap and fast enough. |
| Email | Mailpit in Docker (catches all mail) | Resend or Postmark | Newsletters and alert emails. |
| Environments | `localhost` | Vercel **Preview** (every branch/PR) → **Staging** → **Production** | Production changes go only through a protected `main` branch with required review. No direct production deploys (e.g. no `vercel --prod` from a laptop). |
| Region | n/a | Vercel `bom1` (Mumbai) functions, with the database in the nearest available region | Low latency for readers in Kerala and India. |
| Observability | Console logs | Vercel Analytics & Speed Insights, Sentry | |

Local setup is one `docker compose up` (Postgres, Typesense, Mailpit) plus `pnpm dev`.

**Custom-build alternative:** a hand-built NestJS API with a React admin gives full control, but it adds about 3–4 months to the schedule. Recommendation: start with Payload and extend it with custom admin views (front-page builder, alert console).

---

## 3. Bilingual Content Model (the most important design decision)

There is **one edition**. Each article is written in a single language, and English and Malayalam articles sit next to each other on the same fronts.

```
Article { language: 'en' | 'ml', headline, dek, body, slug, section, tags,
          altHeadline?,               // optional headline in the other language
          byline, primaryImage, status, publishedAt, seo,
          translationOf?: Article }   // optional link, used only if a story is also run in the other language

SiteText (global) { key, en, ml, display: 'en' | 'ml' | 'both' }   // labels, header, footer, block headings
FrontSlot { article, headlineDisplay: 'primary' | 'alt' | 'both' }  // per-slot headline choice
```

- `language` is required and set when the article is created. It controls the fonts, type scale, `lang` attribute, search analyzer and the language of the push alert.
- Sections, tags and authors are shared across both languages. A section can have both an English and a Malayalam display name (e.g. "Kerala / കേരളം").
- **Site interface language:**
  - **Navigation is always English** (menus, section links, search, account links).
  - **Everything else is editor-controlled per element.** Labels, header items, footer, front-page block headings and headlines each have an English value, a Malayalam value, and a display setting: `English | Malayalam | Both`. Examples: the "Top Stories" heading can show "പ്രധാന വാർത്തകൾ", the footer can be in Malayalam, and the "Breaking" label can show both.
  - Editors manage these strings in the editorial app (see §5, *Site Text & Labels*). Changes go live without a code deploy.
  - **Headlines:** an article's headline is in the article's language by default. Editors can add an optional headline in the other language and choose which one appears on a given front-page slot, or show both (main headline plus a smaller subtitle in the other language).
- **Optional language filter:** readers can choose "All / English / മലയാളം" on fronts and in search. The default is All.
- If an article has a `translationOf` link, the page shows "Also in English / മലയാളത്തിലും" and emits `hreflang` tags.
- **URLs:** no language prefix: `/kerala/2026/12/04/flood-alert-idukki-123`. Use ASCII slugs (transliterated for Malayalam) plus the article ID. Unicode slugs turn into unreadable `%E0%B4…` strings when shared.

### Mixing both scripts on one page
- **Per-card language:** every story card, headline and excerpt has its own `lang` attribute and font stack, so a Malayalam headline next to an English one renders correctly and screen readers pronounce each one properly.
- **Balanced type scale:** Malayalam headlines are visually larger and wrap more. Each layout slot gets a script-aware size and a maximum line count so mixed fronts look even. Front-page builder previews show this.
- **Mixed text inside one article:** English names, terms and quotes often appear inside Malayalam copy. The font stacks have to cover both scripts with matching weights.

### Malayalam-specific concerns

| Concern | Plan |
|---|---|
| Fonts | Headlines in **Noto Serif Malayalam** or **Manjari**. Body in **Noto Serif Malayalam**, or **Rachana** for a traditional print look. English headlines in a high-contrast serif (e.g. *Playfair Display* / *Source Serif 4*), body in *Source Serif 4* / *Georgia*. Self-host and subset the fonts. |
| Line height & sizing | Malayalam glyphs are taller and wider. Use a per-locale type scale (line-height ~1.8 vs 1.6, slightly smaller font size). Test headline truncation in both languages. |
| Legacy (non-Unicode) fonts | Many Kerala desks still type in ASCII fonts such as ML-TT / Karthika-era encodings. Build a **paste converter** (legacy → Unicode) into the editor, and reject non-Unicode text on save. |
| Input | Support Unicode only. Mention Inscript/ISM/Google transliteration in the editor help. Optionally add a built-in Manglish → Malayalam transliteration toggle (phase 3). |
| Dates | The masthead shows the Gregorian date and the **Kollavarsham (Malayalam calendar)** date, a nice newspaper touch. Malayalam articles show their timestamps with `Intl.DateTimeFormat('ml-IN')`. |
| Search | One index with per-language analyzers: ICU for Malayalam, plus normalization of chillu characters (old vs new code points) so searches match regardless of how text was typed. A single search box returns both languages. |
| Language detection | When an article is saved, warn if the body's script doesn't match the chosen `language`, to catch mislabelled articles. |
| Machine translation (optional) | A "Draft translation" button creates a linked article in the other language for an editor to revise. It is never published automatically. |

---

## 4. Reader App — Features & Design

### Design language ("newspaper feel")
- **Masthead:** blackletter or serif nameplate, date line (Gregorian and Kollavarsham), weather.
- **Front page grid:** 12-column layout with column rules (thin vertical dividers). Lead story with a large image, secondary stories in 2–3 columns, text-only briefs, an "Opinion" rail. Collapses to one column on mobile, keeping hierarchy through type size.
- **Typography-led:** serif headlines, small-caps section kickers, hairline rules, plenty of whitespace, restrained color (black, off-white `#FAF9F6`, one accent).
- **Article page:** ~680px measure, drop cap, dek, byline with photo, timestamp ("Updated 2:14 p.m. IST"), photo captions and credits, pull quotes, inline related links, correction notes, share bar.
- **Dark mode** and adjustable text size.
- **Accessibility:** WCAG 2.2 AA, semantic landmarks, `lang="ml"` on Malayalam content.

### Pages
Home, Section fronts (Kerala, India, World, Business, Sports, Entertainment, Opinion, Tech), Article, Live blog, Photo gallery, Video, Author page, Tag/topic page, Search, Newsletter signup, About/Contact/Corrections policy.

### Reader features by phase
- **MVP:** home, sections, articles, search across both languages, the "All / English / മലയാളം" filter, breaking news banner, web push opt-in, SEO (sitemaps, News sitemap, JSON-LD `NewsArticle`, OpenGraph), RSS per section.
- **Phase 2:** live blogs with auto-update, newsletters, reader accounts, saved articles, offline reading, "Most read".
- **Phase 3:** comments with moderation, personalization.
- **Out of scope:** ads, paid subscriptions/paywall, native mobile apps, e-paper/print edition. The site is free to read and ad-free, so layouts have no ad slots.

---

## 5. Editorial App — Features

Keep the default screen minimal (**Write → Submit**) and reveal more power by role.

### Roles & workflow
| Role | Can do |
|---|---|
| Reporter / Contributor | Create drafts, upload media, submit for review |
| Sub-editor / Copy desk | Edit, comment, send back, approve |
| Section editor | Publish/schedule in own section, curate section front |
| Chief / Desk editor | Everything editorial, plus home-page curation and **breaking alerts** |
| Admin | Users, sections, settings |

Workflow: `Draft → In Review → Approved → Scheduled → Published → Updated / Unpublished`, for each article. Copy editors can be assigned by language, so Malayalam articles go to Malayalam sub-editors.

### Core features
1. **Story editor:** clean distraction-free writing (Lexical), a language picker (EN/ML) that switches the editor's fonts, headline + dek + body, inline images/embeds (YouTube, X, Instagram), pull quotes, fact boxes, word count, auto-save. The story list can be filtered by language.
2. **Revision history & diff**, inline editorial comments, and story locking (who is editing).
3. **Scheduling & embargo:** publish at a time, auto-unpublish, embargo flag.
4. **Live preview** on desktop and mobile.
5. **SEO panel:** SEO headline, meta description, social image and card preview, canonical URL.
6. **Media library:** upload, focal-point cropping, caption/credit required fields, rights/expiry tracking, alt text in both languages.
7. **Front-page builder:** drag English or Malayalam stories into the same layout slots (lead, secondary, briefs, rails), pin and expire, preview before publish. One layout for the home page and one per section front, with a warning when a headline overflows its slot.
8. **Site Text & Labels manager:** one screen listing every label, header item, footer block and front-page block heading. Each has English and Malayalam values and a display setting (English / Malayalam / Both), with a live preview. Navigation stays English and is edited as a menu here. Admins and chief editors only. Changes are versioned and can be rolled back.
9. **Breaking News & Alerts console** (see below).
10. **Live blog editor:** post quick timestamped updates and pin key posts. Updates appear on the reader page within seconds.
11. **Corrections & updates:** add a visible correction note with a timestamp, kept in an audit trail.
12. **Story budget / planning board:** a Kanban of upcoming stories by desk and date, with assignments.
13. **Newsletter builder:** pick stories and send via the email provider (phase 2).
14. **Analytics dashboard:** real-time readers, top stories, alert click-through (Plausible/GA4 + internal events).
15. **Audit log** of who published, edited and sent alerts.

### Breaking News & Alerts (detail)
- **Alert types:** Breaking banner (site-wide strip), Push notification (web/mobile), Email alert, Homepage "Developing" tag.
- **Compose:** short headline in English, Malayalam, or both (with a character counter suited to push limits; Malayalam uses more characters per word), linked story (optional), audience by preferred alert language (readers choose EN, ML or both when they subscribe), topic segments (e.g. "Kerala", "Sports").
- **Safety:** two-person approval option, a "Send test to me" button, confirmation dialog showing audience size, rate limiting, **recall/expire** (removes the banner and marks the alert retracted).
- **Delivery:** an Inngest job fans out in batches, retries failures, removes dead subscriptions, and records delivered/clicked stats.
- **Banner update:** open pages poll an edge-cached endpoint, so the banner appears within ~20 seconds without a page reload. Recalling an alert clears the cache immediately.

---

## 6. Repository Layout

```
dina/
├── apps/
│   ├── reader/          # Next.js public site
│   ├── cms/             # Payload CMS + custom editorial views
├── packages/
│   ├── ui/              # Shared design system (newspaper components)
│   ├── content-types/   # Shared TS types generated from Payload schema
│   ├── i18n/            # UI strings en.json / ml.json, date/number helpers, Kollavarsham
│   ├── ml-tools/        # Legacy-font → Unicode converter, chillu normalization, transliteration
│   └── config/          # eslint, tsconfig, tailwind presets
├── docker-compose.yml   # Local Postgres, Typesense, Mailpit
└── .github/workflows/   # CI: lint, test, build, preview deploys, gated prod promotion
```

---

## 7. Phased Roadmap

Assumed team: 2 full-stack, 1 frontend/design-focused engineer, 1 designer (part-time), 1 QA (part-time), plus a newsroom product owner.

### Phase 0 — Discovery & Design (Weeks 1–3)
- Interview the editorial desk on workflow, alert policy and how the ML desk works today.
- Choose the masthead/brand, type system for both scripts, and front-page grid. Produce Figma designs for home, section, article, mobile and the editorial screens.
- Decide on the content model (§3), hosting and analytics.
- **Exit:** approved designs, content model and backlog.

### Phase 1 — Foundation (Weeks 4–7)
- Monorepo, CI, local Docker setup. Vercel projects for Preview/Staging, created later in this phase.
- Payload setup: collections (Articles with a `language` field, Sections, Tags, Authors, Media, Users), roles.
- `packages/ui` newspaper components with Storybook, plus the EN/ML type scales.
- Reader shell: masthead, nav, footer, per-language font loading.
- **Exit:** an editor can create English and Malayalam articles on staging and see them together on a front.

### Phase 2 — MVP (Weeks 8–14)
- Reader: home front, section fronts, article page, author/tag pages, search, SEO/sitemaps/RSS, breaking banner, web push opt-in, installable PWA (manifest, icons, "Add to Home Screen" prompt) so iPhone readers can get alerts.
- Editorial: full workflow, scheduling, preview, media library, SEO panel, front-page builder v1 (with per-slot headline language), Site Text & Labels manager, alerts console (banner + web push), legacy font converter.
- Background jobs (Inngest): alert fan-out, ISR revalidation and CDN purge on publish, search indexing.
- Performance budget, accessibility audit, load test (simulate a breaking-news traffic spike).
- **Exit:** soft launch on staging with the newsroom running a parallel "shadow" desk for 1–2 weeks.

### Phase 3 — Launch (Weeks 15–17)
- Seed launch content (sections, authors, site text, first stories). There is no existing site to migrate.
- Editor training and a 1-page playbook per role.
- Security review (OWASP, auth hardening, 2FA for editors), backups and DR drill.
- Production go-live via the gated pipeline, with on-call and monitoring dashboards in place.

### Phase 4 — Growth (Weeks 18–28)
- Live blogs, newsletters, reader accounts, saved articles, most-read, story budget board, analytics dashboard, email alerts, topic-segmented push.

### Phase 5 — Expansion (later)
- Comments, personalization, AI-assisted translation drafts and headline suggestions, audio articles (TTS in EN/ML).

---

## 8. Quality, Security & Operations

- **Testing:** unit tests (Vitest), component tests (Storybook + Testing Library), end-to-end tests (Playwright) covering publish → reader, alert → push, and the language filter. Visual regression tests on fronts that mix both scripts.
- **Performance:** ISR with on-demand revalidation on publish, image CDN, font subsetting, under 100 KB of JavaScript on article pages, edge caching with short TTLs on fronts.
- **Security:** SSO/2FA for editorial users, RBAC on every API, rate limits, CSP, audit logs, dependency scanning, secrets in Vercel environment variables (never in the repo).
- **Reliability:** read-only fallback (CDN serves stale pages if the CMS is down), Neon point-in-time recovery, and a status page.
- **Release process:** feature branches → preview deploys → staging → **approved promotion** to production. No direct production deploys.

---

## 9. Open Decisions (need product owner input)

1. ~~Separate editions or one?~~ **Decided: one edition with both English and Malayalam articles.**
2. ~~Interface language?~~ **Decided: navigation is always English; labels, header, footer and headlines are editor-selectable (English / Malayalam / Both).**
3. ~~Existing site to migrate?~~ **Decided: none. This is a new site.**
4. ~~Monetization?~~ **Decided: no ads and no paid subscriptions.**
5. ~~Native mobile apps?~~ **Decided: no. Mobile readers use the responsive site / PWA with web push.**
6. ~~Print edition?~~ **Decided: no print edition or e-paper.**
7. ~~Hosting?~~ **Decided: develop locally first, then deploy to Vercel.**

---

## 10. Immediate Next Steps

1. Confirm the open decisions above.
2. Scaffold the monorepo (`apps/reader`, `apps/cms`, `packages/*`).
3. Build a clickable prototype of the home and article pages in both languages to validate the newspaper look early.
4. Define the Payload collections and bilingual content model, and seed sample EN/ML stories.
