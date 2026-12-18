# B2C-only application
- [x] Remove hiring entry points, registration choices, dashboards, navigation and discovery integrations; retain redirect-only legacy URL and all saved data. No database migrations or account mutations.
- [x] Update public information and career copy; verify candidate-only registration payload without creating a test account, signed-in career tools and desktop/mobile navigation. Real Google/email sign-in and historical non-career account end-to-end checks not exercised; existing auth preserved, routing rules tested.

# Premium International Resume Studio redesign (uploaded spec)
- [x] ATS Professional (8) and Visual Professional (4) collections with filter, thumbnails from the member's own content, statement headers and tinted sidebars; long entries flow across pages. 94 tests pass; gallery, previews, Creative PDF and Word download checked signed in, phone layout without overflow. External ATS parsing not exercised.
- [x] Refine existing templates with larger readable typography, elegant section rules and clearer premium gallery guidance; 83 tests pass including standard headings, unchanged facts and single-column reading order. Corporate desktop and Executive phone previews verified. External ATS compatibility and newly downloaded exports were not exercised.
- [x] Audit existing resume builder: routes, data model, templates, PDF/DOCX export, ATS, AI integrations.
- [x] Eight spec templates (Classic, Modern, Executive, Tech Professional, Innovator, Corporate, Creative, Graduate) with distinct layout configs; four legacy designs preserved. Database constraint widened for the two new keys.
- [x] Studio interface: gallery with distinct thumbnails, live preview, debounced autosave with race guard, desktop split view; verified persistence across reload.
- [x] Multi-page support: entry keep-together, no isolated section headings, page numbering, A4 + US Letter; covered by layout tests.
- [x] PDF + real DOCX export (docx library, ZIP signature and Letter dimensions tested); preview and PDF render from shared shape data.
- [x] Controlled customization: navy/slate accents added, page size, section order/visibility; zoom controls and page count in preview.
- [ ] ATS Professional vs Visual Professional output-mode labelling in the Studio UI.
- [ ] Additional section types (languages, awards, publications, volunteer, custom) — requires additive career-schema extension shared with profiles.
- [ ] QA matrix: all 8 templates with fresher/experienced/senior/career-transition content and 1–3 page exports (partially covered by layout tests; full visual matrix pending).

# Milestone 2
- [x] Refine recruiter menu and screens into hiring-specific stages and options; six tool panels grouped into role definition, sourcing/assessment and interview/decision stages. Verified signed-in desktop/phone menus, no overflow/runtime errors, four regression tests pass; presentation only, no new hiring functionality.
- [x] Separate recruiter presentation from professional workspace: hiring-focused dashboard/navigation and role-appropriate account settings; seven tests pass, desktop/phone hiring view and professional regression verified, no runtime errors. No saved roles changed.
- [x] Recruiter-only settings and workspace switching retired by the B2C-only request; historical roles remain unchanged.
- [x] Remove demo labels, fabricated recruiter figures and sample dashboard inspiration; verified signed-in candidate/recruiter screens on desktop/phone, no overflow, 15 relevant tests pass. Existing saved user records were preserved.
- [x] Harden repeated Google sign-in attempts and session handoff; six relevant tests pass and Google-style callback reaches the workspace.
- [ ] Verify original incognito/account-selection failure — blocked: real Google account-selection failure was not reproducible; needs a live retry after publication.
- [x] Add JD-based resume keyword match scoring with matched/missing terms and transparent calculation; verified saved-resume and Resume Studio flows on desktop/mobile, stale-score removal and 16 relevant tests; no resume mutations.
- [x] Add public FAQs and Community member discussions; verified signed-in posting/replies, persistence, owner deletion, sitemap and desktop/mobile. Admin deletion is enforced by RLS; no admin account was available for an end-to-end moderation check.
- [x] Phase 1 visual transformation: global ivory/gold design system and inspirational candidate dashboard; no new backend features.
- [x] Apply shared visual language to landing, auth, career tools and public pages; preserve existing workflows and document presentation.
- [x] Verify signed-in desktop/mobile navigation, resume saving/preview/export, ten template choices, job discovery, profile/settings and public pages. All 40 tests pass; no overflow on checked screens.
- [ ] PWA installation verification — blocked: no existing manifest, service worker or install handling was found; no new PWA infrastructure added in this UI-only phase.
- [x] Add public About, Contact and Privacy pages with supplied email; verified navigation, mobile layout and sitemap inclusion.
- [x] Replace the default website icon with a SoulSkill-branded icon; verified the preview serves the 64px PNG and small-size readability. Awaiting publication.
- [x] Private candidate profile, validation, completeness and profile photo storage.
- [x] Resume CRUD, defaults, three live templates and PDF export.
- [x] Working sidebar and mobile navigation; preserve dashboards.
- [x] Test profile/resume persistence, multipage PDF, cross-owner write denial, photo uploads, dashboard and sign-out.
- [ ] Verify read isolation between two populated candidate accounts — blocked: only one account exists.

# Resume Studio upgrade
- [x] Ten original templates, gallery and full-size previews.
- [x] Persist fonts, accents, section order and visibility; matching paginated preview/PDF.
- [x] Private PDF/DOCX upload, extraction, editable review, original-file management.
- [x] Optional evidence-based AI suggestions with explicit acceptance.
- [x] Verify imports, customization, persistence, multipage export, deletion and existing profile/dashboard flows.

# Visual UX enhancement
- [x] Professional workplace imagery: landing hero and feature photos, candidate career-growth banner, recruiter interview banner, Resume Studio empty-state illustration.
- [x] Optimized WebP CDN assets, lazy loading, alt text, rounded containers; dashboards stay clean.
- [x] Verified desktop and mobile layouts via screenshots; full test suite passes.

# Authentication methods
- [x] Remove visitor-facing Lovable login without changing platform integrations, accounts or roles.
- [x] Disable Lovable auth provider and confirm Google/email remain enabled through hosted configuration tools.
- [x] Verify sign-in and sign-up screens on desktop and mobile; all 19 existing tests pass.
- [ ] GitHub sign-in — blocked: not supported by Lovable Cloud.

# SoulSkill 2.0 career transformation
- [x] Candidate Resumes menu: verified DOCX upload, editable review, saved edits, PDF export, resume-linked application tracking and employer URL access on desktop/mobile.
- [ ] Milestone 1: career intention onboarding, editable future identity, affirmations and real-data journey dashboard.
- [ ] Milestone 2: private vision board, affirmation history and searchable daily/weekly journal.
- [ ] Milestone 3: historical 30-day journeys, task tracking, reflections and daily alignment routine.
- [ ] Milestone 4: authenticated evidence-based AI coach and non-destructive Resume Studio tailoring.
- [ ] Milestone 5: personal growth reports, export and cohesive candidate navigation/visual positioning.
- [ ] Verify each milestone: persistence, owner isolation, recruiter privacy, mobile/PWA and existing feature regressions.

## Wrap-up status
- Resume flow verified end-to-end while signed in; all 27 tests passed and latest automatic build reports OK.
- Broader career milestones are partially implemented, not acceptance-complete; remaining verification and refinements are parked at the user's credit check-in stop.
- Evidence-grounded AI coaching now verified with real AI output and persisted history; tailored-copy end-to-end checks remain pending.
- Two-account privacy verification remains blocked by the lack of a second populated candidate account.
- PWA verification remains pending; paused at the user's stop.
- Employer application submission occurs on the employer's website; no direct employer integration is implemented.
# Real job listings
- [x] Replace the two identified test jobs with three live-checked India job listings, preserving Preparing status and existing resumes.
- [x] Show company, location, checked date and genuine employer application links.
- [x] Verify the real listings on desktop and phone.

# Evidence-based AI Career Coach
- [x] Use owned saved profile and selected/default/latest resume; keep goals separate from achievements.
- [x] Render exact source facts, labeled AI actions, unknowns and next action; do not write profile/resume changes.
- [x] Preserve opt-in journal privacy, input on errors and private coaching history.
- [x] Run grounding/privacy tests and verify actual AI output, history reload and phone layout.

# Social-impact pricing
- [x] Free Career Support now requires approval for fresh graduates and first-time job seekers: 90 days once per account, no auto-charge; approval activation verification waits for the owner account.
- [x] Premium ₹99/₹199/₹299/₹499 plans from the database, savings/expiry display, Popular/Best Value; prices verified in public pricing and signed-in billing.
- [x] Server-side gating: AI tools (50/month fair use), premium templates, multiple resumes; ATS behind upgrade prompt. Tests for prices, access, expiry, signatures.
- [ ] Razorpay Standard Checkout: complete existing order creation, checkout modal, verified activation and webhook; verify ₹99/₹199/₹299/₹499 durations — blocked: secure Razorpay connection was declined; exposed credentials must be regenerated and entered securely. Latest request is test payments, superseding live setup.
- [x] Cover letter generation built (see Cover letters section).

# Cover letters and approved free access
- [x] Any industry and target country per resume; India and UK guidance with named sources, explicit unverified fallback elsewhere; context passed to AI suggestions as wording context only. Saved across reload in the walkthrough.
- [x] India guidance from Naukri's career guide and the National Career Service CV builder, labelled as published advice, not an official standard.
- [x] Cover letter studio in Resume Studio: AI selects facts from the saved resume, letter assembled from those exact facts, keyword coverage, edit, save, reopen, copy, Word download, delete; verified end to end with a temporary member. Wording is plain; richer phrasing is a possible follow-up.
- [ ] Free Career Support: freshers only (fresh graduates, first-time job seekers), owner approval on a review screen, 3 months free once per account; approval account soulvest1111@gmail.com — permission blocked until that account signs up.
- [x] Apply ₹99/₹199/₹299/₹499 to everyone; explicit one-time 14-day trial and approved fresher access reflected in billing and secure access checks. 82 tests pass; desktop/mobile price and warning checks pass.
- [ ] Verify trial activation and owner approval end-to-end — no real account access changed for testing; owner approval account has not signed up.

- [ ] Connect Razorpay and test all four durations — blocked: secure connection declined; no simulated payments or activation.

- [ ] Assign fresher-approval permission to soulvest1111@gmail.com after its verified SoulSkill account exists.

- [x] Warn experienced users not to claim fresher access on pricing and billing; declaration confirmation states the resume must reflect experience accurately. No automatic detection claim.

# Pre-LinkedIn launch check (requested 2026-12-17)
- [x] End-to-end walkthrough with temporary members: public pages, sign-in redirect, profile, resume, templates, PDF/Word, ATS match, cover letter, billing, other tools, phone widths — all passed. Not exercised: real Google sign-in, real email sign-up with confirmation email, feedback submission, AI coach answer, resume upload.
- [x] Share feedback in the workspace menu and on Pricing and Plans & billing; phone menu link verified.
- [x] Email the project owner for every saved feedback or bug submission, with bot protection and retry-safe delivery; verified a real form submission, its saved row and a sent owner-email event. All 104 tests pass and the automatic build is clean.
- [ ] Razorpay payment testing — deferred by the owner on 2026-12-17 until after the free early-access period; needs the Razorpay connection.
- [x] Free early access for every signed-in member via one switch in the access check; 50 AI actions/month kept; payment, trial and request prompts replaced by an early-access notice. Verified on the owner account and a brand-new member.
- [x] Optional email tick box at sign-up (unticked by default) and a switch in Privacy & account, stored with its date; switch verified. Saving the choice from a real email sign-up was not exercised.
- [ ] Premium reminder emails to members who agreed (for later, when paid plans start): needs a marketing email service; not sendable through the built-in app emails.

# Motivational visual redesign (requested 2026-12-17)
- [x] Every screen: new sunrise imagery and affirmations on the home page, sign-in, public pages, Pricing and a daily-affirmation banner on all workspace screens; affirmation card beside the resume in Resume Studio. Original imagery and wording; no outcome guarantees. Home page keeps a photo (owner's choice). Checked on phone and desktop with no sideways overflow; 98 tests pass.

# Preparation suggestions (requested 2026-12-17)
- [x] Suggest practice and learning sites (LeetCode, HackerRank, GeeksforGeeks, OnlineGDB and others) by profession/industry on Interview prep; links only, labelled as independent sites.

# Unique positioning (stated 2026-12-17)
- [x] Lead the home page with: resume builder inspired by The Secret by Rhonda Byrne — Manifest, Believe, Achieve through Visualization, Affirmations and Desired actions; with an independence note. "First" claim left out until verified.

# Action feedback on every screen (uploaded brief, 2026-12-18)
- [x] 1–2 Busy buttons with in-progress labels, no double clicks; success and plain-language error toasts with Try again.
- [x] 3 AI progress panel with steps, time hint, Cancel and AI actions left; progress and Cancel verified in Resume Studio.
- [x] 4 Resume autosave after 1 second with status beside the title; valid, invalid and reloaded states verified.
- [x] 5–6 Skeleton placeholders; top progress bar and instant menu highlight.
- [x] 7–8 Empty lists with one line and one button; delete confirmation naming the item, Undo for 5 seconds. Discussion publish/Undo/committed deletion verified with two new timer tests.
- [x] 9–10 Field errors on leaving a field, focus first error on submit; focus rings, busy/live regions, 44 px tap targets. Two new validation tests; profile, discussion and feedback focus checks pass.
- [x] Discussions and Plans & billing aligned with shared busy, validation, confirmation, Undo and retry feedback. Eleven desktop/phone browser checks passed with no page errors or horizontal overflow; temporary-member data only.

# Real AI answers (requested 2026-12-18)
- [x] Resume assistant and coach already call a real model; fixed written summaries arriving as notes that could not be added. Written summary, experience bullets and skills are now accepted when every quote is wording from the resume. Coach gives a direct answer above facts and suggestions. Verified with a temporary member: summary written, accepted and saved; bullets written; coach answer on desktop and phone width. Not checked: tailoring to a job description, skills task, the published site.

# Speed on mid-range phones (requested 2026-12-18) — no feature, wording or design changes
- [ ] 1 Record JavaScript size per route before and after.
- [ ] 2 Load heavy parts on use; public pages free of signed-in code.
- [ ] 3 Responsive images (640/960/1600 WebP), lazy below the fold, width and height everywhere.
- [ ] 4 Self-host Instrument Serif and Manrope, used weights only, swap, preload body font.
- [ ] 5 Query caching (60 s lists), prefetch resume links, fewer/smaller fetches, 20-item pages.
- [ ] 6 Indexes for per-user filters; review access policies.
- [ ] 7 Debounced preview (300 ms) and memoised template rendering.
- [ ] 8 Stream AI answers as they are written.
- [ ] 9 Lighthouse mobile 90+ on home and pricing; create a new GitHub workflow here with Lighthouse and a basic end-to-end check (owner chose this 2026-12-18).

# Resume template refinement (uploaded brief, 2026-12-18) — after the speed work
Saved resumes keep content and template; original designs; Classic and Modern stay free.
- [ ] 1 Eight templates: Classic, Modern, Compact, Executive, Technical (no photo); Professional Photo, Creative, Fresher (photo optional).
- [ ] 2 Photo: crop and zoom, circle or rounded square, Show photo switch, under 200 KB, ATS hint.
- [ ] 3 ATS safety on non-photo templates; one-click "Make an ATS-safe copy" in Classic.
- [ ] 4 Customise: 6 accents, 3 font pairs, spacing, reorder and show/hide sections, A4 default with US Letter.
- [ ] 5 Picker: thumbnails with own data, filter chips, instant switching.
- [ ] 6 Page fit: live page count, spill warning, "Fit to one page" not below 9.5 pt.
- [ ] 7 Export: PDF and Word match preview, FirstName_LastName_Resume file name, progress.
- [ ] 8 Optional India fields hidden by default; dates like "Jan 2024 – Present".
