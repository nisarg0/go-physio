# Go Physio — Product Specification (MVP Ideation)

## 1. Core Value Proposition
Help physiotherapy patients remember their prescribed exercises and perform them with **correct form**, while letting physiotherapists build and reuse personalized exercise plans in seconds.

## 2. Business & Access Model
- **Patients: 100% Free (No Paywall).** Patients never pay to view prescribed routines or (in later phases) add personal exercises.
- **Monetization: Doctor / Physiotherapist-Led (B2B).** Revenue comes directly from the physiotherapist/clinic side (e.g., solo practitioner or clinic subscriptions).

## 3. Exercise Catalog & Visibility Model
- **Global Catalog (MVP Scope — Focused 20):** Restricted strictly to **20 high-frequency exercises** — **10 Frozen Shoulder** and **10 Knee Rehabilitation** (`data/exercises.json`), each backed by a high-polish vertical mobile parametric SVG animation (`animations/`), with the full 90-exercise catalog archived in `data/exercises_full_archive.json` for later expansion.
- **Therapist / Clinic Library:** Created on the fly when a physiotherapist prescribes an exercise not in the catalog; includes inline video recording/upload and **immediately autocompletes by name** for reuse across all future patients.
- **Patient Personal Exercises (Phase 2 / Post-MVP):** Patients will be able to add extra exercises alongside prescribed ones in a separate personal section.

### Custom Video Recording Flow (Physiotherapist)
1. Physio types an exercise name while building a patient's plan.
2. If no match exists in Global + Therapist libraries, an inline **"+ Create '[Name]'"** button appears.
3. Physio taps **Record Video** (or uploads from gallery), adds quick cues/common mistakes, and saves.
4. The video is compressed/uploaded asynchronously in the background, attached to the patient's plan immediately, and indexed into the therapist's library so typing that name next time autocompletes with the saved video.
5. *Privacy guard:* Remind therapists to demonstrate the move themselves (avoiding filming patients) when recording reusable library clips.

## 4. MVP Delivery & Zero-Backend Architecture (Phase 1)
To launch with **₹0 cost and zero external accounts (no Firebase/Supabase required initially)**:
- **100% Bundled Web App:** All 20 exercises (`data/exercises.json`) and all 20 parametric vertical SVG animations (`animations/`) are bundled directly inside the static web app (~40 KB total—loads instantaneously and caches cleanly on the patient's phone).
- **Stateless Personalized Links & Free Hosting Target:** The doctor selects exercises on the doctor page, sets reps/holds/side, enters the patient name, and taps **Share via WhatsApp**. The routine is encoded right inside the link URL, hosted for free via **GitHub Pages under `nisarg0`** (e.g., `https://nisarg0.github.io/go-physio/`) with zero database or backend setup!
- **Local Drafts & Future Upgrade:** Doctor's recent patients save in browser storage for now; a lightweight cloud database + video storage (Supabase + Cloudflare R2) can be plugged in later only when scaling to multi-clinic custom video uploads.

### Patient Flow (Minimal View-Only MVP)
1. Patient taps the WhatsApp link — opens immediately in their mobile browser.
2. Sees a super clean, unnumbered list of their prescribed exercises, with each card showing only:
   - **Exercise Name**
   - **Side** (e.g., `Left leg`, `Right shoulder`, `Both sides`)
   - **Repetitions / Sets** (e.g., `3 sets × 10 reps` or `3 reps`)
   - **Hold Time** (e.g., `10 sec hold`, if applicable)
   - **`Play Video` button** — tapping it opens/plays the exercise demonstration animation (along with optional quick form cues / "avoid this" notes).
3. No sign-up, no passwords, no progress tracking, and no privacy hurdles in Phase 1.

### Deferred to Phase 2 (Post-MVP)
- Patient progress / daily check-in tracking and pain flags.
- Patient-added personal exercises ("My Added Exercises" section alongside prescribed routine).
- Privacy hardening (opaque tokens, authentication) if/when scaling to larger clinics.

## 5. Key Differentiators (From Competitor Review Analysis)
- Zero-friction patient access (magic link / WhatsApp link or simple phone login—no repeating 8-character access codes).
- Fast inline custom video recording (solves a top complaint in Physitrack/MedBridge reviews).
- Clean, form-first mobile UI with large text, position grouping (floor vs. standing), and hold timers.
- Completely free for patients with the freedom to manage their full personal exercise list in one place.

*See also: [market_and_data_research.md](./market_and_data_research.md)*
