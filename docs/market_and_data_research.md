# Go Physio — Competitive Landscape, Review Insights, Data Sources & MVP Blueprint

## 1. Competitive Landscape

Home Exercise Program (HEP) software is an established market, divided into global clinical heavyweights and emerging local/mobile-first tools.

### Global Leaders
| Product | Positioning | Strengths | Pricing / Target |
| :--- | :--- | :--- | :--- |
| **Physitrack** (Patient app: *PhysiApp*) | Global gold standard for HEP + telehealth | 18,000+ exercises, outcome measures (PROMs), adherence analytics, built-in telehealth, Hindi & multi-language support | Per-practitioner monthly SaaS; mid-to-large clinics |
| **MedBridge** (Patient app: *MedBridge GO*) | Clinical education (CEUs) + HEP ecosystem | High-production 3D exercise videos, huge library, EMR integrations, Remote Therapeutic Monitoring (RTM) | Premium annual subscriptions; hospitals & US clinics |
| **Rehab Guru** | Modern HEP + Practice Management (EMR) | Clean branding, customizable templates, scheduling, notes, and payments in one platform | Tiered GBP/USD pricing; UK, Australia, US clinics |
| **HEP2go** | Fast, budget exercise sheet builder | Very quick search-and-print/email workflow | Freemium / budget tiers; solo practitioners |

### India-Focused & Regional Alternatives
- **Kinmo, VirtueLife, SmartPT Online, Physiqcian:** Built around Indian clinic realities—INR pricing, **WhatsApp-native delivery** (links/PDFs rather than forcing standalone app installs), and regional languages (Hindi, Marathi, Tamil, Telugu, etc.).
- **Practo Ray / PhysioCare PMS / PappyJoe:** Primarily appointment, billing, and EMR management rather than deep form-guided exercise libraries.

---

## 2. What Competitors Lack (From App Store, Play Store, G2, Capterra & Reddit Reviews)

### Patient Complaints
1. **Login & App-Install Friction:** Patients (especially older adults) hate downloading a dedicated app, remembering passwords, or repeatedly entering 8-character access codes (a frequent *MedBridge GO* complaint). Many drop off before ever viewing their routine.
2. **Rigid Routine Flow:** Patients cannot easily reorder exercises to match comfort (e.g., doing all lying-down floor exercises together before standing ones).
3. **Form Clarity & Safety Between Visits:** Generic videos don't call out *common mistakes* or let patients quickly flag *"this causes sharp pain—should I stop?"*.
4. **Poor Accessibility & No Offline Mode:** Small fonts, cluttered clinical UIs, and videos that fail to load on spotty home Wi-Fi hurt compliance.

### Physiotherapist Complaints
1. **Bloated, Poorly Tagged Libraries:** Searching 18,000+ exercises often returns dozens of irrelevant variations, slowing down 15–30 minute clinic sessions.
2. **Hard-to-Upload Custom Exercises:** Recording and attaching a quick custom variation on a phone is often clunky or locked behind higher paid tiers.
3. **Click-Heavy Dosage Edits:** Adjusting sets, reps, hold times, and progressions across patients takes too many clicks; therapists want fast reusable templates.
4. **Pricing & Security Trust:** USD/GBP per-seat pricing is steep for independent physios; *HEP2go* also suffered trust erosion on `r/physicaltherapy` over past security/data breach concerns and paywalling basic features.

### Clear Differentiators for Go Physio
- **Zero-friction patient access:** Open via WhatsApp / magic web link *or* simple phone OTP login (no 8-character codes or heavy onboarding).
- **30-second prescription builder:** Clean, well-tagged starter catalog + one-tap protocol templates (e.g., *Lumbar Mobility Phase 1*, *Frozen Shoulder Starter*).
- **1-tap custom exercise capture:** Physio films a 10-second clip during the session, adds reps/notes, and saves it to their private library immediately.
- **Form-first patient view:** Large readable cards, step-by-step cues, explicit "avoid these mistakes" callouts, built-in hold timer, and optional 1-tap pain/completion logging.

---

## 3. Physiotherapy Exercise Data Sources

Purely open-source *clinical physiotherapy* JSON datasets are rare—most open GitHub repositories are general fitness/mobility databases. The best strategy is a **hybrid pipeline**:

### Ready-to-Use Open-Source JSON Datasets (Base Layer)
1. **Free Exercise DB (`yuhonas/free-exercise-db`)**
   - **License:** Public Domain (The Unlicense)
   - **Contents:** 800+ exercises in structured JSON + images (muscles, equipment, instructions, category). Filterable for stretching, bodyweight, and low-impact strengthening.
   - **Link:** https://github.com/yuhonas/free-exercise-db
2. **MoveKit Exercise Database (`movekit-dev/exercise-database`)**
   - **Contents:** ~700 exercises (JSON/CSV) with movement patterns, aliases, equipment, and 3D previews.
   - **Link:** https://github.com/movekit-dev/exercise-database
3. **Open ExerciseDB (`Glowupp-app/open-exercisedb`)**
   - **Contents:** 300+ lightweight JSON exercises with cues and difficulty ratings.
   - **Link:** https://github.com/Glowupp-app/open-exercisedb
4. **Wger (`wger-project/wger`)**
   - **Contents:** Open-source self-hostable REST API with multilingual exercise names, muscles, and equipment.
   - **Link:** https://github.com/wger-project/wger

### Clinical Physiotherapy Reference (Gap-Filling Layer)
- **PhysiotherapyExercises.com** (https://www.physiotherapyexercises.com): Free, clinician-built open-access library covering orthopedics, neuro, and geriatric rehab (e.g., chin tucks, pendulum swings, heel slides, McKenzie press-ups, nerve glides). *Note: Check terms/licensing before reusing any third-party illustrations or verbatim text; use it as a clinical taxonomy reference and author original cues/visuals for commercial apps.*

### Recommended Collection Plan for Go Physio
1. **Seed 80–120 Core Clinical Physio Exercises** across 7 primary regions: Neck/Cervical, Shoulder, Lower Back/Lumbar, Hip, Knee, Ankle/Foot, and Wrist/Elbow.
2. **Enrich with Rehab-Specific Fields** missing from fitness datasets: `common_mistakes`, `pain_stop_cue`, `hold_seconds`, `side_bilateral`, `position` (supine/prone/seated/standing—so routines auto-group cleanly!), and `rehab_phase` (acute, subacute, strengthening).
3. **Visual Media:** Start with clean, uniform instructional illustrations/animations (or partner with 1–2 physiotherapists to film short 5–10s clips) so licensing is 100% clean.

---

## 4. Core MVP Components

### Physiotherapist Side
- **Smart Exercise Catalog:** Fast search + filter by body part, position, and rehab goal.
- **Custom Exercise Creator:** Add title, instructions, common mistakes, and upload/record a short video or photo.
- **Patient Plan Builder:** Pick 5–15 exercises (or load a saved template), set sets/reps/hold/frequency + personal notes, and assign to a patient.
- **Instant Sharing:** Assign directly to the patient's account + generate a shareable WhatsApp/web link.

### Patient Side
- **Frictionless Login / Access:** Simple phone/email login (or magic link) that immediately shows their active prescribed routine.
- **Guided Exercise View:** Clear visual demo, step-by-step cues, "mistakes to avoid," prescribed sets/reps/hold timer, and grouping by position (floor vs. standing).
- **Optional MVP Progress Tracking:** Simple daily "Done" checkmark per exercise + optional pain indicator (`No pain / Mild / Sharp pain`) visible to the physiotherapist.
