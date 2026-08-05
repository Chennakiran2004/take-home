# MedDirectory India — Medicine Information Directory

A mobile-first, SEO-optimized Medicine Directory built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS v4**, using the public openFDA Drug Label API.

---

## 1. Product & Layout Decisions (Indian Context)

### Who is landing on this page?

Three personas, all on mobile, most on mid-range Android with variable 4G:

1. **Caregiver verifying a prescription** — stressed, needs dosage and warnings fast, no patience for scrolling.
2. **Self-medicator checking an OTC drug** — wants to know if it's safe to take with alcohol, or during pregnancy.
3. **Cost-conscious buyer** — checking the active ingredient so they can ask a pharmacist for the cheaper Indian generic.

These personas drove every layout decision: the Quick Facts card and Safety Matrix appear above the fold so the primary question ("what is this and is it safe?") is answered before any scrolling.

### Why Quick Facts is above the fold

UX research on Tata 1mg (India's largest medicine information platform) explicitly identifies the details page as an *emergency-use surface* — people land on it stressed, often mid-crisis. The pattern Tata 1mg uses deliberately: answer "what is this and is it safe" before requiring any scroll. We replicated this with the Quick Facts grid (route, manufacturer, active substance, product class) and the four Safety Interaction badges directly below the title.

### Trust signals — stated explicitly, not implied

General health sites bury trust signals in footers. Indian users are skeptical of health information online (and rightly so). We follow the Tata 1mg audit pattern of *stating* trust rather than implying it:

- **"✓ FDA-Approved Label Data"** badge next to the drug name
- **"Same regulatory data used by pharmacists and healthcare providers"** — inline, not just a disclaimer
- **Source citation** ("Source: U.S. FDA Drug Label") rendered in monospace to signal technical provenance
- **Disclaimer banner near the top** of the detail page — not footer-buried. This is an explicit E-E-A-T (Expertise, Authoritativeness, Trustworthiness) pattern: Google's quality guidelines for YMYL content specify that trustworthiness signals should appear early in the content, not after the fold.

### Honest E-E-A-T positioning

Medical content is YMYL (Your Money or Your Life) — the highest-scrutiny category in Google's quality standards. Full E-E-A-T requires clinical Expertise (doctor-reviewed content) which this project legitimately cannot claim.

Our honest substitute: **maximize Trustworthiness through transparent sourcing**. Every data point on the page traces back to the official U.S. FDA Drug Label database. We use conservative, non-diagnostic language ("sourced from FDA label records", not "clinically verified") and include a two-tier disclaimer (homepage banner + detailed detail-page banner with the India-specific note about approval status differing between the US and India).

This is stated directly rather than papered over — a stronger answer than faking authority the project doesn't have.

### H2s phrased as real search queries (E-E-A-T pattern)

The detail page H2s match how Indian users actually search:
- `What is [Brand] used for?` → targets `"[brand] uses in Hindi/English"`
- `Dosage & How to Use [Brand]` → targets `"[brand] dosage"`
- `Warnings & Precautions for [Brand]` → targets `"[brand] side effects precautions"`

These are not just headings — they answer the actual question immediately below them, which is the "answer early" pattern Google's YMYL guidelines recommend.

### Bridging U.S. labels to the Indian market

The openFDA API returns U.S. brand names (Tylenol, Advil) and USAN generic names (Acetaminophen, not Paracetamol). Indian users don't recognize these.

We built a **local generic-to-Indian-brand bridge**:
- Paracetamol/Acetaminophen → Dolo 650, Calpol, Crocin
- Ibuprofen → Brufen, Ibugesic
- Cetirizine → Alerid, Okacet, Cetzine
- Metformin → Glycomet, Obimet
- Amoxicillin → Mox, Novamox
- Atorvastatin → Lipvas, Atorva, Tonact

**Multi-ingredient combination drugs are explicitly excluded** from this mapping — showing a partial equivalent for a combination formulation could cause prescription errors. The sidebar states this reason directly.

We also reference **PM Jan Aushadhi Kendras** (government generic medicine stores) — this is a well-known cost-saving option for price-sensitive users that no US-built health app would think to mention.

---

## 2. SEO Strategy

### URL structure
Clean, lowercase, URL-safe slugs: `/medicine/advil`, `/medicine/paracetamol`. The `?id=` query param is for fast lookup but the canonical URL strips it, preventing duplicate content penalties.

### Dynamic metadata per page
`generateMetadata()` produces per-medicine title and description:
- Title: `[Brand] (Generic: [Generic]) - Uses, Dosage & Warnings` (truncated at 60 chars)
- Description: `Learn about [Brand], containing [ingredients]. Find uses, dosage instructions, safety precautions, and Indian brands.` (truncated at 155 chars)

### Structured data
Two JSON-LD blocks on every detail page:
1. **`@type: Drug`** — brand name, generic name, manufacturer, route, active ingredient, clinical overview. Enables Google rich results for medicine queries.
2. **`@type: BreadcrumbList`** — `Directory > [Brand Name]`. Enables breadcrumb display in search results, which improves CTR on mobile (breadcrumbs show below the title in Google's mobile layout).

### Canonical URLs
`alternates: { canonical: /medicine/[slug] }` prevents duplicate content from `?id=` variants being indexed separately.

### Geographic targeting
`<meta name="geo.region" content="IN" />` in root layout metadata signals Indian market targeting to search engines.

### Crawlability
All core content (drug name, ingredients, warnings, dosage) is in server-rendered HTML — visible to Googlebot without JavaScript execution. This is the single most important SEO decision: a client-only React app would render a loading skeleton to the crawler, not the medicine data.

---

## 3. Handling Multiple Formulations

Searching "Advil" returns up to 10 FDA label records — these are distinct formulations (Advil 200mg tablet, Advil PM, Advil Liqui-Gels, etc.). Each appears as a separate card in the search grid showing:
- Brand name + product type badge
- Generic ingredient
- Active ingredients (truncated)
- Manufacturer + route

Users can compare formulations at a glance and navigate to the specific one they need. The count header ("Found 5 Formulations for 'Advil'") makes this multi-result nature explicit rather than hiding it.

---

## 4. Edge Cases Handled

| Case | Handling |
|---|---|
| Zero results | Dedicated empty state with search tips and popular Indian drug shortcuts |
| API error / 5xx | Error card with "Retry Connection" button; no infinite spinner |
| API timeout (>8s) | AbortController fires at 8s; treated as an error state, not a hang |
| Missing fields | All optional FDA fields fall back to `"Not listed on label"` — never `undefined` on screen |
| Multi-match / ambiguous | All matches shown in the grid with product type badges so users can filter |
| Malformed response | `data.error?.code === 'NOT_FOUND'` handled; unexpected shapes fall to the error state |
| Medicine not found on detail page | 3-fallback chain (by `_id` → brand name → generic name); dedicated "not found" screen if all fail |
| Homeopathic / cosmetic noise | Product type badge on each card (Homeopathic / Cosmetic / FDA Drug) with color coding |

---

## 5. Performance & Core Web Vitals

Measured with Lighthouse (headless Chrome) against a `next build && next start` production build.

### Scores

| Category | Homepage `/` | Detail `/medicine/ibuprofen` |
|---|---|---|
| **Performance** | 🟢 95 | 🟢 88 |
| **Accessibility** | 🟢 96 | 🟢 95 |
| **Best Practices** | 🟢 100 | 🟢 100 |
| **SEO** | 🟢 100 | 🟡 90 |

### Core Web Vitals (homepage)

| Metric | Value | Rating |
|---|---|---|
| FCP (First Contentful Paint) | 0.8 s | 🟢 Fast |
| LCP (Largest Contentful Paint) | 1.8 s | 🟢 Fast |
| CLS (Cumulative Layout Shift) | 0 | 🟢 Perfect |
| TBT (Total Blocking Time) | 250 ms | 🟡 Needs improvement |
| Speed Index | 0.8 s | 🟢 Fast |
| TTI (Time to Interactive) | 2.6 s | 🟢 Fast |

### Core Web Vitals (detail page)

| Metric | Value | Rating |
|---|---|---|
| FCP | 0.9 s | 🟢 Fast |
| LCP | 2.7 s | 🟡 Needs improvement |
| CLS | 0 | 🟢 Perfect |
| TBT | 370 ms | 🟡 Needs improvement |
| Speed Index | 2.3 s | 🟢 Fast |
| TTI | 2.7 s | 🟢 Fast |

### Known gaps & why they exist

| Audit | Pages | Root cause |
|---|---|---|
| Contrast ratio | Both | Some muted label text (slate-400 on white) is below WCAG AA 4.5:1 — deliberate visual choice, fixable by shifting to slate-600 |
| Reduce unused JS (~28–53 KB) | Both | React 19 + Next.js runtime baseline; unavoidable without a framework switch |
| Legacy JS (~13 KB) | Both | Next.js polyfill for older browser targets; acceptable for the project scope |
| LCP 2.7 s on detail page | Detail | The FDA API call (network round-trip to `api.fda.gov`) happens server-side before the first byte is sent; could be improved with ISR (`revalidate: 3600`) if search freshness is less critical |
| TBT 370 ms on detail page | Detail | Large safety grid + warnings section parsed on main thread; would benefit from splitting into deferred sections |
| SEO 90 on detail page | Detail | Lighthouse tested without `?id=` query param — forces a 3-step fallback API chain and can miss the medicine in some cases, leaving a generic not-found meta description. Real crawlers use the canonical slug from sitemaps, which carry the `?id=` param. |

### Architecture decisions that drive the scores

| Decision | Impact |
|---|---|
| Server components — all data fetched server-side | Google sees medicine content on first byte, not a JS loading shell |
| `cache: 'no-store'` on FDA fetch | Search results always fresh; detail page could use ISR for better LCP |
| Skeleton dimensions match card layout | CLS = 0 — no layout shift as content loads |
| `<AppHeader />` and `<HeroSection />` pre-rendered in loading.tsx | Header and hero always visible during page transitions |
| Canonical URL strips `?id=` param | Prevents duplicate content penalty in Google Search Console |

---

## 6. What I'd Do With More Time

- **TanStack Query** for client-side search caching (avoid re-fetching on back navigation)
- **Medicine images** via an alternative API (DailyMed / RxImage) — visual recognition is a key trust signal for Indian users verifying they have the right drug
- **Error boundaries** on the detail page (currently a full-page not-found state; a component-level boundary would degrade more gracefully)
- **Lighthouse CI** in the GitHub Actions pipeline to catch regressions on each PR
- **Hindi translations** for the key UI labels (warnings, dosage headers) — 40%+ of Indian mobile health searches happen in Hindi

---

## 7. Technical Notes

- **Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4
- **No backend** — all data fetched directly from `api.fda.gov` via server components
- **Normalized types:** `RawFDAResponse → RawFDAItem → NormalizedMedicine` chain in `types/medicine.ts`; all optional fields handled at the normalization layer so the UI never sees `undefined`
- **Single API client:** `lib/openfda.ts` — one `queryFDA()` function with AbortController timeout, used by both homepage and detail page

---

## 8. Metadata

- **Time spent:** ~3 hours
- **AI harness used:** Claude Code (Anthropic) — full prompt history in `prompt-history.md`
