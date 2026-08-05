# Prompt History

This document details the exact, raw sequence of prompts sent to the AI coding agent during the development of this assignment.

---

### [Turn 1]
**Prompt:**
> give me the step by step plan plan to build the website

**Agent Action:**
* Analyzed workspace structure (Next.js 16, TypeScript, Tailwind CSS v4).
* Fetched and researched openFDA Drug Label API format and keys via Node scripts.
* Created an initial `implementation_plan.md` focusing on SEO, device performance, warnings parsing, and Indian market equivalents.

---

### [Turn 2]
**Prompt:**
> before implementing the plan 
> 
> [5:01 PM, 8/4/2026] +91 82692 80399: design for the Indian market —
> who's landing on this page
> what device they're on
> what layout builds trust for medical websites (not just what said by ai, research on some applications)
> what should actually rank
>  
> along with the reasoning part of these things
> [5:01 PM, 8/4/2026] +91 82692 80399: frontend part , layout, structuring, content managing, mainly SEO is very very important
>  
> because vallu backend em develop cheymani cheppaledhu already api's ichi frontend build chey mannaru
>  
> so dini midha main priority vuntey select avvachu
> 
> and don't give the plan for the whoel give me thep aln step by step 

**Agent Action:**
* Performed research on design patterns of top Indian health apps (Tata 1mg, Practo, Netmeds, Apollo Pharmacy).
* Updated the implementation plan with specific reasons for clinical color palettes, safety status warning grids, Indian medicine name mapping, and specific Indian user searches to rank for.
* Structured the roadmap into 6 distinct, sequential implementation steps.

---

### [Turn 3]
**Prompt:**
> Build a Next.js 16 (App Router) + TypeScript + Tailwind CSS "Medicine Directory" 
> web app for the Indian market, using the public openFDA Drug Label API 
> (no API key, https://api.fda.gov/drug/label.json). No backend beyond Next.js 
> server components/route handlers.
> 
> REAL API RESPONSE SAMPLES (use these to design types and fallback logic — 
> do not assume the idealized shape from the assignment PDF; the live API is 
> messier):
> 
> --- Sample 1: search=openfda.brand_name:"advil"&limit=3 ---
> [PASTE JSON HERE]
> 
> --- Sample 2: a record with a missing/sparse field (e.g. 
> search=_missing_:warnings&limit=1) ---
> [PASTE JSON HERE]
> 
> Known quirk to design around: a loose brand_name search (no .exact modifier) 
> can return unrelated products before the intended brand (e.g. "advil" can 
> surface an unrelated homeopathic product first). Design the search/results 
> UI to handle weak/irrelevant matches gracefully, not just true zero-results.
> 
> FEATURES
> 1. Homepage (app/page.tsx): search input for a medicine name, calls openFDA 
>    (search=openfda.brand_name:"<term>"*&limit=10), renders result cards 
>    (brand name, generic name, manufacturer, route). Include explicit UI 
>    states: idle, loading (skeleton), zero-results (with spelling suggestion 
>    + popular-search links: Paracetamol, Ibuprofen, Cetirizine, Metformin, 
>    Amoxicillin), error/timeout (retry button), and results. Include a 
>    "Popular searches in India" quick-link widget.
> 
> 2. Medicine details page (app/medicine/[name]/page.tsx), server component, 
>    using `await params` (Next.js 16 async params — verify the installed 
>    Next.js version and its actual async params behavior before writing 
>    route handlers, don't assume):
>    - Quick Facts card: active ingredients, purpose, manufacturer, route.
>    - Sections with headings matching real search intent: 
>      "What is [Brand Name] used for?", "Dosage & How to Use [Brand Name]", 
>      "Warnings & Precautions for [Brand Name]".
>    - Safety grid (pregnancy / alcohol / driving / kidney-liver): derive 
>      each badge FROM THE ACTUAL warnings/purpose text returned by the API 
>      for that specific label. If the label doesn't mention a category, 
>      show "Not specified on label" — never assume or hardcode a status.
>    - Format long FDA label strings as bullet points/short paragraphs, not 
>      raw walls of text.
>    - Health disclaimer banner near the top of the page (not footer-only): 
>      "This information is sourced from the U.S. FDA drug label and is not 
>      medical advice. Consult a registered medical practitioner before use."
>    - Label the data source honestly: "Source: U.S. FDA Drug Label" — do 
>      not imply the drug is approved for use in India.
>    - Dynamic metadata via generateMetadata: title under 60 chars 
>      ("[Brand Name] (Generic: [Generic Name]) - Uses, Dosage & Warnings"), 
>      description under 155 chars.
>    - JSON-LD Drug schema in the page head, populated only with fields 
>      actually present in the API response (omit fields like 
>      pregnancyCategory if not present in the source data — do not 
>      fabricate them).
> 
> 3. Indian generic-name mapping: a local dictionary mapping SINGLE-INGREDIENT 
>    generics only to common Indian brand names, labeled "Also known by these 
>    names in India" (not "substitute" or "equivalent" — informational only):
>    PARACETAMOL/ACETAMINOPHEN -> Dolo 650, Calpol, Crocin
>    IBUPROFEN -> Brufen, Ibugesic
>    CETIRIZINE -> Alerid, Okacet, Cetzine
>    METFORMIN -> Glycomet, Obimet
>    AMOXICILLIN -> Mox, Novamox
>    ATORVASTATIN -> Lipvas, Atorva, Tonact
>    Do NOT include combination drugs (e.g. do not map Ibuprofen to Combiflam, 
>    since Combiflam is a combination product, not an Ibuprofen equivalent).
> 
> TECHNICAL REQUIREMENTS
> - TypeScript interfaces for the raw openFDA response AND a separate 
>   normalized/safe type that UI components consume, in types/medicine.ts. 
>   Base these on the real samples above, not the assignment PDF's 
>   simplified example. Write these before any UI code.
> - lib/openfda.ts: API client with AbortController-based 8-second timeout, 
>   safe array/field extraction (never render "undefined" — fall back to 
>   "Not listed on label"), Indian brand dictionary lookup.
> - Shared components: SearchBar, MedicineCard, ErrorState/EmptyState 
>   (one shared component, not duplicated per page), SkeletonLoader, 
>   Disclaimer.
> - No duplicated fetch/normalize logic between homepage and details page.
> - Mobile-first Tailwind styling: 16px minimum body text, large touch 
>   targets, no hover-dependent interactions, teal/slate clinical color 
>   palette with sufficient contrast for accessibility.
> - Handle these visibly in the UI, not just try/catch: zero results, 
>   weak/irrelevant matches, API error/timeout, missing fields on a result, 
>   malformed/empty array responses.
> 
> VERIFY
> - Run npm run build and npm run lint at the end and fix all errors.
> - Manually check: a query with multiple formulations (advil), a 
>   generic-only query (paracetamol), a no-match query (notarealdrug), 
>   and the sparse-field sample above, to confirm the fallback UI (not a 
>   crash or "undefined") renders correctly.
> 
> OUT OF SCOPE for this build (do not implement, I'll note these as 
> future work instead): tab/query-param switching between multiple drug 
> formulations on the same URL, PM Jan Aushadhi generic-store data.
> 
> Work through this in logical phases (types → API client → homepage → 
> details page → edge cases → polish) and tell me what you're doing at 
> each phase before moving to the next.

**Agent Action:**
* Created `types/medicine.ts` defining raw and normalized TypeScript shapes.
* Programmed the API client and warning parser utilities in `lib/openfda.ts` with 8s AbortController.
* Developed components: `Disclaimer`, `StatusState` (shared error/empty/idle screen), `SkeletonLoader`, `SearchBar`, `MedicineCard`, and client `SearchForm`.
* Structured `app/loading.tsx` to handle route transition shimmers.
* Built server-rendered homepage `app/page.tsx` using `searchParams`.
* Implemented dynamic details route `app/medicine/[name]/page.tsx` with async `params` and `searchParams`, dynamic SEO metadata, and Schema.org structured data.
* Solved a Node 18 runtime incompatibility with Next.js 16/Turbopack by injecting JS polyfills (`toSorted`, `Object.groupBy`) directly into the Next.js execution entrypoint.
* Resolved all ESLint compilation warnings, resulting in a successful build and `npm run lint` clearance.
