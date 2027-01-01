# Go Physio — Deep UX Analysis & Product Design Blueprint (MVP Phase 1)

> **Scope Anchor (Locked-In Phase 1 MVP):**
> - **Patient Side:** Strictly **view-only** via a personalized WhatsApp web link (`gophysio.app/p/<token>`). Zero login, zero app install, zero progress tracking, zero clutter. Patients tap the link and see only their prescribed exercises, looping form videos, form cues, mistakes to avoid, and sets/reps/holds.
> - **Physiotherapist Side:** Sub-30-second mobile/tablet routine creation ("tick, tick, tick" 5–15 exercises with smart defaults), inline custom exercise video recording with background upload into a reusable auto-completing therapist library, and 1-tap WhatsApp sharing.
> - **Monetization:** Physiotherapist/clinic-led SaaS (patients always 100% free).
> - **Phase 2 Context Only (Excluded from Phase 1 UI):** Patient-added personal exercises and optional adherence/pain logging.

---

## 1. User Personas & Real-World Physical Contexts

Designing Go Physio from a desk monitor will produce a product that fails in the field. Both primary users operate under **severe physical, environmental, and cognitive constraints** that must dictate every layout and interaction decision.

### Persona A: Dr. Ananya Deshmukh (32) — Busy Outpatient Physiotherapist
- **Clinical Environment:** High-volume orthopedic clinic (18–25 patients/day, 20–30 minute overlapping slots alongside IFT/TENS/ultrasound modalities).
- **Physical Posture & Ergonomics:** Standing beside a treatment plinth or walking a patient toward reception. Holding a mid-range Android phone or iPhone **in one hand (thumb-zone reach only)** while gesturing with the other hand—or tapping with slightly damp/gel-wiped fingertips.
- **Time & Cognitive Budget:** **20–30 seconds** at the tail end of a session before the next patient walks in. If prescribing takes 90+ seconds or requires typing sets/reps into 10 separate modals, she abandons the tool and reverts to scribbling stick figures on paper or filming a shaky 2-minute video on the patient's own phone.
- **Connectivity & Device Reality:** Clinic Wi-Fi drops in interior treatment bays; device constantly hands off between spotty clinic Wi-Fi and 4G/5G. Already lives inside **WhatsApp / WhatsApp Business** all day.

### Persona B: Mr. Ramesh Kulkarni (64) — Senior Rehab Patient (Post-TKR / Chronic Lumbar Pain)
- **Physical Posture & Ergonomics:** Exercising at home on a firm mattress or yoga mat on the floor, often in moderate stiffness or pain. **Phone is propped against a pillow, wall, or water bottle 3–5 feet away.** He cannot easily bend forward to pinch-zoom or tap tiny icons mid-stretch.
- **Sensory & Motor Realities:** Presbyopia (frequently removes reading glasses while lying flat on his back), reduced contrast sensitivity, mildly stiff/arthritic fingers. Needs **distance-legible numbers**, generous touch targets (`≥48–56px`), high-contrast typography, and zero clinical jargon (*"Lying on Back: Straight Leg Raise"* instead of *"Supine Unilateral SLR"*).
- **Digital Mental Model:** Does not understand "apps vs. browsers," passwords, or 8-character clinic access codes. Opens links **exclusively inside WhatsApp's in-app browser**. Has 40+ noisy family/neighborhood WhatsApp groups—any unstarred message gets buried within 48 hours.

### Persona C: Priya Nair (38) — Working Adult (Frozen Shoulder / Cervical Strain)
- **Physical Posture & Ergonomics:** Fits 10 minutes of exercises between work meetings; phone propped on a desk next to a laptop or kitchen counter.
- **Behavioral Reality:** Low patience for bloated onboarding or long instructional videos. Wants to glance at a looping 8-second motion, verify the key form cue and mistake to avoid, execute her reps with a quick hands-free hold timer, and move on.

### Real-World Environment Matrix

| Constraint Dimension | Physiotherapist (Clinic) | Patient (Home) | Core UX Implication |
| :--- | :--- | :--- | :--- |
| **Viewing Distance** | 12–16 inches (handheld) | **3–5 feet** (propped on floor/bed) | Patient Focus View needs oversized numerals (`28–32px`) and clean, uncluttered visual silhouette. |
| **Hand Availability** | One-handed (thumb-only) | **Hands-free** during exercises | Therapist needs bottom-anchored actions & full-row taps; Patient needs auto-looping video + screen Wake Lock + audio hold timer. |
| **Session Time Tolerance** | ≤30 seconds end-to-end | 10–20 minutes per home session | Therapist flow must eliminate modal detours & pre-fill smart dosages; Patient flow must prevent screen sleep & minimize posture transitions. |
| **Browser Context** | Chrome / Safari PWA (or mobile web) | **WhatsApp In-App Browser** (iOS SFSafariViewController / Android Chrome Custom Tabs / OEM browsers) | Zero login walls, strict `playsinline muted` video handling, `100dvh` safe-area layouts, H.264 universal encoding. |
| **Connectivity** | Clinic Wi-Fi ↔ 4G handoffs | Variable home Wi-Fi / 4G | Background resumable video uploads for therapist; tiny poster frames + <2 MB looping clips + text-first progressive loading for patient. |

---

## 2. End-to-End Journey Maps & Friction Audits

### Journey 1: Physiotherapist Prescription Flow (Target: <30 Seconds for 10 Exercises)

#### Time & Tap Budget (Happy Path: 10 Catalog Exercises)
| Step | Target Time | Taps | User Action | UX Mechanism Enabling Speed |
| :--- | :--- | :--- | :--- | :--- |
| **1. Start** | 0–3s | 1 | Opens Go Physio → taps `+ New Plan` (or lands directly on Quick Builder) | No marketing/analytics dashboard wall blocking creation. |
| **2. Patient Info** | 3–6s | 1–2 | Types patient name (`Ramesh K`). Phone number is **optional**. | If phone is entered → `wa.me/<phone>` opens direct chat. If skipped → `wa.me/?text=...` opens WhatsApp's native contact picker (often faster than typing 10 digits!). |
| **3. Select Exercises** | 6–18s | 10 (or 3 with template) | Taps body-part pill (`Knee`, `Back`) or loads a 1-tap Protocol Template, then rapid **"tick, tick, tick"** across rows. | Full-row tap targets (`64px` height), zero page reloads, instant fuzzy search across clinical + alias names (`SLR`, `bridge`), sticky bottom count bar. |
| **4. Quick Dosage Review** | 18–24s | 0–3 | Reviews smart pre-filled dosages; tweaks only exceptions (e.g., changes `Both` → `Left`, bumps hold to `10s`, adds 1-line note). | Inline `- / +` steppers and `L / R / Both` pills right on the review card—**never a modal per exercise**. |
| **5. Share via WhatsApp** | 24–27s | 2 | Taps `Share on WhatsApp` → WhatsApp opens pre-filled → taps Send. | Generates opaque token immediately (`<200ms`), formats warm, scannable, privacy-safe message. |

#### Inline Custom Video Sub-Flow (Target: +20–30s, Zero Draft Loss)
```mermaid
flowchart LR
    A["Search 'Wall Angels'"] --> B["No exact match → Tap '+ Create & Record'"]
    B --> C["Slide-up Drawer opens (Draft saved in IndexedDB)"]
    C --> D["Pick Position (1 tap) + Tap Record (5-12s clip)"]
    D --> E["Optional 1-line cue → Tap 'Save & Add'"]
    E --> F["Drawer closes instantly; Exercise ticked in Plan"]
    F --> G["Video compresses & uploads in background (resumable)"]
    F --> H["Indexed into Therapist Library for instant future autocomplete"]
```

#### Friction Audit — Where Competing Tools Fail Therapists
1. **The "Where Did My 8 Selected Exercises Go?" Crash:** Navigating to a separate `/exercises/new` page clears unsaved selections or loses scroll position. **Fix:** Custom creation MUST live in a **non-destructive slide-up sheet/drawer** while the draft plan auto-persists in `localStorage`/`IndexedDB` on every tap.
2. **The 60-Second Upload Freeze:** Blocking the `Save` button while a 45 MB 4K iPhone clip uploads over congested clinic Wi-Fi kills the entire session. **Fix:** Close the drawer immediately, attach the exercise optimistically with a `"Uploading video… 38%"` badge, and allow sharing the WhatsApp link even while upload finishes in the background (see Section 4).
3. **Click-Heavy Dosage Tax:** Physitrack/MedBridge force therapists through multi-field forms for every single exercise. **Fix:** Pre-populate clinically valid defaults per movement category (Mobility vs. Isometric vs. Strength) so 80% of exercises require **zero** dosage edits.
4. **Search Misses on Shorthand Terms:** Physios type `"SLR"`, `"VMO"`, `"cat cow"`, `"TKR"`, or `"heel slide"`. **Fix:** Maintain rich clinical alias arrays and rank **Therapist's Own Library** matches above Global Catalog matches with a clear `Your Video` badge.

---

### Journey 2: Patient WhatsApp-to-Exercise Flow (Strictly View-Only MVP)

#### End-to-End Flow & Emotional Arc
| Stage | Patient Action | Cognitive / Physical State | Critical UX Requirement |
| :--- | :--- | :--- | :--- |
| **1. WhatsApp Receipt** | Sees message from Dr. Ananya in WhatsApp chat. | Distracted; skeptical of spammy links; wants reassurance it's easy. | Clean clinic preview card (no medical diagnosis!), clear copy: *"No app download or login needed"*, plus `"Star ⭐ this message"` tip. |
| **2. First Tap (<1.5s Load)** | Taps link → opens in WhatsApp in-app browser. | Expects instant access. Any login box or app-store banner causes 50%+ drop-off. | **Zero gates.** Immediate personal header: *"Hi Ramesh · Your Exercise Plan from Dr. Ananya"* + `"8 exercises · ~12 mins"`. |
| **3. Routine Overview** | Scans exercises grouped by body position (`Lying on Back` → `Seated` → `Standing`). | Wants to know *where* to start (bed vs. floor vs. chair) before getting down on the mat. | Position group headers explain why they're grouped; poster frames load instantly; prominent sticky **`Start Routine →`** CTA. |
| **4. Active Execution (Focus View)** | Props phone 3–5 ft away on floor/bed. Watches looping demo, checks reps/hold, performs exercise, taps `Next`. | Hands occupied; eyes 4 feet from screen; afraid of "doing it wrong" or triggering pain. | Looping video top half, giant dosage strip, optional 1-tap **Hold Timer with 3s prep + audio chime**, max 2–3 DO cues + 1–2 AVOID cues, Wake Lock active, giant `Prev / Next` bar. |
| **5. End of Routine** | Finishes last exercise (`8 of 8`). | Wants closure without nagging forms or account signups. | Calm stateless completion screen: *"All 8 exercises viewed! Great job."* + `Start Again` button + optional 1-tap *"Message Dr. Ananya on WhatsApp"* (if therapist enabled clinic number) + pain-safety note. |

#### Friction Audit — Where Competing Tools Fail Patients
1. **The "Download PhysiApp + Enter 8-Character Code" Wall:** Seniors routinely abandon home rehab before seeing Exercise #1. **Fix:** Direct token link in mobile web browser; zero authentication in Phase 1.
2. **The "Up-Down-Up-Down" Posture Yo-Yo:** Prescriptions ordered alphabetically or by tick-order force a post-op knee patient to lie on the floor, stand up, sit down, and get back on the floor three times. **Fix:** **Auto-group by body position** by default (Supine → Side/Prone → Quadruped → Seated → Standing).
3. **The "Screen Went Black Mid-Hold" Annoyance:** Default 30-second phone auto-lock turns the screen dark right when the patient is holding a 20-second bridge, forcing them to break form and tap the phone. **Fix:** Activate **Screen Wake Lock API** inside Focus View.
4. **The "Wait, Am I Doing This Right?" Anxiety:** Generic silent fitness videos leave patients unsure whether their back should stay flat or arch. **Fix:** Pair every looping video with **1–2 explicit "Avoid This" cues** in plain language and a **`0.5× Slow`** playback toggle.

---

## 3. Patient View-Only Screen Architecture & Exercise Card Anatomy

### Why Strictly Two Screens (Overview → Focus View)
Do **not** embed 10 auto-playing videos in a single scrolling feed.
- **Technical failure mode:** 10 simultaneous `<video>` elements inside WhatsApp's WebView exhaust memory on budget Android phones, stutter on 4G, and waste 20–30 MB of mobile data on load.
- **Ergonomic failure mode:** Moving thumbnails distract older adults trying to read cues, and card density makes dosage unreadable from 3–5 feet away.

Instead, Phase 1 uses a disciplined **two-screen architecture**:
1. **Screen A — Routine Overview:** Lightweight scannable index grouped by body position. Uses crisp static WebP poster thumbnails (`~15–25 KB` each) so the entire plan paints in under 1 second. Tapping any card—or tapping the sticky bottom **`Start Routine`** button—launches Focus View at that exercise.
2. **Screen B — Active Exercise Focus View:** Full-attention execution mode displaying **one exercise at a time** with distance-readable dosage, looping demonstration video, scannable DO/AVOID cues, and oversized `Prev / Next` controls (`Exercise 3 of 8` provides spatial orientation without database tracking).

### Exercise Card Anatomy (Overview vs. Focus View)

#### A. Routine Overview Card (Compact, Scannable)
1. **Left Thumbnail (`88×88px`, `12px` radius):** Clean start-position poster frame + subtle play triangle overlay.
2. **Center Content:**
   - **Plain-English Title (`18px` SemiBold, max 2 lines):** e.g., `Glute Bridge` *(avoid clinical codes)*.
   - **Dosage Pill Row (`15px` Bold, high contrast):** `3 sets × 10 reps` · `Hold 5s` · `Both sides` (Side badge highlights in distinct indigo/teal pill when unilateral: **`LEFT LEG ONLY`** so patients don't accidentally train the wrong side!).
   - **Doctor Note Indicator (only if present):** Subtle inline badge `📝 Note from Dr. Ananya`.
3. **Right Affordance:** Large chevron `›` (entire card is a single `≥96px`-tall touch target).

#### B. Active Exercise Focus View Anatomy (3–5 Foot Legibility)
Ordered strictly from **most visible at distance** to **reference detail**:
1. **Compact Top Bar (`48px`):** `← All Exercises` | `Exercise 3 of 8` | Position badge (`Lying on Back`).
2. **Video Stage (`42–46dvh`, dark slate `#0F172A` frame for body silhouette contrast):**
   - **Auto-loops silently by default** (`autoplay muted loop playsinline webkit-playsinline`).
   - **Tap anywhere on video** to Play/Pause (shows brief translucent icon feedback).
   - **Floating corner controls (`≥44px` tap targets):**
     - Bottom-left: **`0.5× Slow`** toggle pill (slows playback to 0.5× so patients can inspect subtle joint alignment—a massive clinical form-accuracy booster!).
     - Bottom-right: **Sound toggle** — *ONLY shown if the clip contains an audio track* (e.g., custom physio clip with voiceover), labeled clearly **`🔇 Tap for Voice`** so patients don't miss spoken cues!
     - Top-right: **`⤢` Fullscreen** expand icon for landscape viewing.
   - **Aspect Ratio Handling:** Global catalog clips standardized to **4:3 or 1:1** (fits cleanly without cropping limbs). Custom physio clips (often 9:16 portrait or 16:9 landscape) render with `object-fit: contain` inside the capped `46dvh` stage so cues and dosage remain visible above the fold.
3. **Exercise Title + Side Banner:**
   - Title in **`24px` Bold** (`#0F172A`).
   - If unilateral (`Left` or `Right`), display an unmistakable high-contrast pill right under the title: **`LEFT SIDE ONLY`** (prevents the #1 home rehab mistake).
4. **Hero Dosage Strip (Readable from 4 Feet):**
   - Soft tinted card (`#F0FDFA` with `#0F766E` border) showing 3 cleanly separated stat blocks with **`28px` Bold** numerals and `13px` uppercase labels:
     - **`3` SETS** | **`10` REPS** | **`5 sec` HOLD** *(omit Hold column if `0s`; show Frequency e.g. `2× Daily` subtly below)*.
5. **Optional Stateless Hold Timer (Shown ONLY when `hold_seconds > 0`):**
   - Single `52px`-tall pill button directly beneath Dosage: **`⏱ Start 5-Second Hold Timer`**.
   - **Hands-Free Micro-Interaction:** Tapping starts a **3-second `"Get Ready..."`** countdown (giving the patient time to put the phone down or get into position!) → gentle rising Web Audio chime → giant countdown (`5… 4… 3… 2… 1`) → calm completion chime → `"Rest & Repeat"` button.
   - *Why this belongs in Phase 1:* It is 100% client-side, stateless form-execution aid (zero backend writes, zero login, zero tracking clutter).
6. **Doctor's Personal Note (Conditional — Shown First Above Generic Cues):**
   - Warm highlight card (`#EFF6FF` / blue-slate accent): **`Dr. Ananya's Note:`** *"Stop lifting if you feel pinching in your lower back."*
7. **Paired Visual Form Cues (Strict Word Budget — No Paragraphs!):**
   - **Setup (1 line, ≤10 words):** *"Lie on your back, knees bent, feet hip-width apart."*
   - **DO THIS (Green `#15803D` checkmarks, max 3 bullets, ≤10 words each):**
     - ✓ Press heels into the mat and lift hips smoothly.
     - ✓ Squeeze glutes gently at the top; keep breathing.
   - **AVOID THIS (Warm Amber/Red `#B45309` warning triangle, max 2 bullets, ≤10 words each):**
     - ⚠ Don't arch your lower back at the top.
     - ⚠ Don't let your knees cave inward.
8. **Calm Safety Micro-Footer:**
   - *"Mild stretch or muscle effort is normal. Stop if you feel sharp, shooting, or worsening pain."*
9. **Sticky Bottom Navigation Bar (`68px` + `env(safe-area-inset-bottom)`):**
   - `[ ← Prev ]` (35% width, secondary outline, `52px` tall) + `[ Next Exercise → ]` (65% width, high-contrast teal `#0F766E`, `52px` tall). On the final exercise, changes to **`Finish Routine ✓`**.
   - *Accessibility rule:* Allow horizontal swipe if desired, **never** rely on swipe-only navigation—older adults strongly prefer explicit labeled buttons.

### Smart Position Grouping Logic
When the patient opens their Routine Overview, exercises automatically group into a clinically ergonomic sequence so patients never bounce repeatedly between floor and standing:

1. **Lying on Back** *(Supine)*
2. **Lying on Side / Stomach** *(Side-lying / Prone)*
3. **On Hands & Knees** *(Quadruped — hidden if 0 exercises)*
4. **Seated** *(Chair / Bed Edge)*
5. **Standing** *(Wall / Free-standing)*

- **Subtle Orientation Banner:** *"Grouped by body position so you don't have to keep getting up and down."*
- **Clinician Override:** In the Therapist Review screen, a small toggle defaults to **`Auto-group by position (Recommended)`**, with an option to switch to **`Keep my exact order`** when a clinician deliberately prescribes a standing warm-up before floor work.

### Screen Wake Lock & Hands-Free Reliability
- Request `navigator.wakeLock.request('screen')` upon entering **Focus View**, and automatically re-acquire on `document.addEventListener('visibilitychange', ...)` if the patient briefly switches apps and returns.
- Release wake lock cleanly when returning to Routine Overview or closing the tab to preserve battery.
- On older iOS WebViews where `navigator.wakeLock` is unavailable, silent looping HTML5 video provides partial keep-awake resilience; fail silently with zero intrusive permission dialogs.

---

## 4. Physiotherapist Builder & Inline Custom Video UX

### Core Design Principle: "Zero Modal Tax, One-Handed Thumb Speed"
A physiotherapist standing beside a patient will use Go Physio daily **only if** creating a 10-exercise routine feels faster than writing on paper.

### A. Speed-First Multi-Select ("Tick, Tick, Tick")
1. **Top Header (Compact, Collapses on Scroll):**
   - Single-line **Patient Name** input + optional **WhatsApp Number** field (with 1-tap paste / country-code default e.g. `+91`).
2. **Search + Quick Filters (Sticky Below Header):**
   - Instant fuzzy search input (`Search 100+ moves or your videos...`) with clear `×` button and `+ Custom` quick icon on the right.
   - **Row 1 — Protocol Templates (1-Tap Bundles):** Horizontal scroll of clinic starter packs (`Lumbar Acute (6)`, `Knee OA Starter (7)`, `Frozen Shoulder (6)`, `Neck Desk Relief (5)`). Tapping a template immediately ticks its exercises (with an `Undo` toast) so the physio just unticks 1 or adds 2!
   - **Row 2 — Body Part Pills:** `All` · `My Videos (14)` · `Neck` · `Shoulder` · `Back` · `Hip` · `Knee` · `Ankle` · `Wrist`.
3. **Exercise Selection List (Optimized for Thumb Tapping):**
   - Every row is **`64px` tall**; tapping **anywhere on the row** toggles selection (not just the tiny 20px checkbox!).
   - Row anatomy: Small thumbnail (`44×44px`) | Exercise Name (`15px` SemiBold) + subtle subtitle (`Lying · 3×10 · 5s hold` + `Your Video` teal tag if from Therapist Library) | Large circular check indicator on the right (`✓` fills teal + light row tint `#F0FDFA` + subtle haptic vibration on Android).
   - **Already-selected exercises stay easy to track:** Sticky bottom bar shows **`8 selected · Review & Share →`** (tapping the count expands a quick peek or advances straight to the compact Review screen).

### B. Smart Default Dosages & Rapid Review Screen
Every exercise in the Global Catalog and Therapist Library stores **movement-aware clinical defaults** so therapists only edit exceptions:

| Movement Category | Default Sets | Default Reps | Default Hold | Default Frequency |
| :--- | :--- | :--- | :--- | :--- |
| **Static Stretch / Mobility** | 1 | 5 | 20 sec | 2× / day |
| **Isometric Activation** | 2 | 10 | 5 sec | 2× / day |
| **Dynamic Strengthening** | 3 | 10 | 0 sec (none) | 1× / day |
| **Nerve Glide / Gentle ROM** | 1 | 10 | 0 sec | 2× / day |

On the **Review & Share** screen (single scrollable list, zero sub-modals):
- Each selected exercise card shows inline compact pill steppers:
  - `Sets: [ - ] 3 [ + ]` | `Reps: [ - ] 10 [ + ]` | `Hold: [ - ] 5s [ + ]`
  - Side segmented toggle: `[ Both | L | R ]`
  - Collapsed `+ Add personal note` link (expands a 1-line text field only if tapped).
  - Trash/remove icon (`×`) and optional drag handle if `Custom Order` is chosen.

### C. Inline "+ Create & Record" Custom Video Flow
When a physio types a name not found in Global + Therapist libraries (e.g., `"Seated Band External Rotation"`):
1. **Immediate Inline Trigger:** Top row of search results renders a high-visibility dashed action card:
   **`+ Create & Record "Seated Band External Rotation"`**
2. **Non-Destructive Slide-Up Drawer (Draft Preserved Underneath):**
   - **Name:** Pre-filled from search text (editable).
   - **Body Position (1-Tap Pills):** `[ Lying ] [ Seated ] [ Standing ]` (required for patient grouping; takes 1 tap).
   - **Video Capture Zone:**
     - **Privacy Guardrail Banner (Amber-tinted, concise, above capture button):**
       > 🛡️ **Library Privacy Tip:** Demonstrate the move yourself—avoid filming patients—so you can safely reuse this clip across future patients.
     - Two equal buttons: **`🎥 Record Clip (5–12s)`** (launches camera directly) and **`📁 Pick from Gallery`**.
     - Toggle below capture zone: **`[✓] Save to My Library (autocompletes for future patients)`** — checked by default; unchecking creates a **patient-only private clip** if the physio specifically wants to film a one-off home setup without polluting their clinic library!
   - **Optional Quick Cues (Never Blocking Save):**
     - `Key Cue (optional):` 1-line input *(e.g., "Keep elbow tucked to ribs")*
     - `Mistake to Avoid (optional):` 1-line input *(e.g., "Don't shrug shoulder")*
   - **Smart Default Dosage:** Auto-set to `3 sets × 10 reps` (editable in Review).
   - **Primary CTA:** **`Save & Add to Plan`** (instantaneous—does NOT block waiting for upload).

### D. Video Compression & Upload Resilience on Spotty Clinic Wi-Fi
Clinic Wi-Fi is notoriously unreliable, and modern phones shoot 4K at 3–5 MB/second.

1. **Capture Guidance:** Display a gentle on-screen helper: *"Film 1–2 slow reps (5–12 seconds). It loops automatically for the patient."* Soft warning at 15s, max cap at 25s (prevents 150 MB uploads).
2. **Resilient Background Upload Pipeline:**
   - Immediately store the captured video blob in **IndexedDB** so a Wi-Fi-to-4G switch or accidental tab refresh never destroys the clinician's recording.
   - Use **resumable chunked uploads (TUS protocol / presigned multipart)** with automatic exponential backoff retry.
   - Server-side transcoding (e.g., Cloudflare Stream / Mux / FFmpeg worker) outputs universal **720p H.264 MP4 (`+faststart`)** (~1.2–2 MB for 10s) + **WebP poster thumbnail**.
3. **Share-While-Uploading UX (Critical Real-World Edge Case):**
   - If the physio taps **`Share on WhatsApp`** while a custom video is still at `45%`:
     - **Do NOT block them from sending the WhatsApp link!**
     - Generate and share the link immediately, while showing a compact persistent toast in the physio's app: *"Plan shared! Finishing custom video upload (45%) — keep tab open ~10s."*
     - If the patient taps the link during those 10–30 seconds while transcoding completes, that single exercise card displays: *"Dr. Ananya's video is finishing processing — tap Refresh in a few seconds"* while **all text cues, dosage, and the other 9 exercises work immediately**.

### E. Pre-Filled WhatsApp Message Formatting
When the physio taps **`Share on WhatsApp`**, launch `https://wa.me/<optional_phone>?text=<encoded_message>`:

```text
Hi Ramesh, here is your home exercise plan from Dr. Ananya (8 exercises):

👉 https://gophysio.app/p/k8m2x9q4v7n3

• No app download or login needed — just tap the link to watch your form videos.
• Tip: Star ⭐ this message in WhatsApp so you can find your routine easily tomorrow.
```

**Why this copy works:**
- Zero medical diagnosis or sensitive body-part leakage in plain chat text.
- Immediately removes senior hesitation (*"No app download or login needed"*).
- Solves the #1 link-loss problem using a native WhatsApp habit patients already understand (*"Star ⭐ this message"*).

---

## 5. WhatsApp In-App Browser & Technical UX Edge Cases

This is where consumer health web apps quietly succeed or fail. Every edge case below requires an explicit UX + engineering contract.

### 1. OpenGraph Privacy-Safe Link Preview
WhatsApp fetches OpenGraph tags on Meta's servers and displays them on locked phone screens and forwarded chats. **Never leak PHI (patient full name, diagnosis, injured body part) in URL slugs or OG metadata.**
- **URL Format:** Unguessable high-entropy opaque token (`gophysio.app/p/9xK4mP2vQ8nL`, 12+ chars base62). Serve HTTP headers `X-Robots-Tag: noindex, nofollow` and `Referrer-Policy: no-referrer`.
- **`og:title`:** `Your Home Exercise Plan — Dr. Ananya Deshmukh` *(or Clinic Name; never "Ramesh Kulkarni's L4-L5 Disc Bulge Plan")*.
- **`og:description`:** `Tap to view your prescribed exercise videos and step-by-step form guide. No login required.`
- **`og:image`:** Clean, high-trust 1200×630 card with warm clinical branding and clear visual cue ("Tap to View Routine").

### 2. iOS & Android Inline Video Traps
| Platform / Browser Trap | What Breaks in the Wild | Required UX & Engineering Fix |
| :--- | :--- | :--- |
| **iOS WhatsApp (`SFSafariViewController` / `WKWebView`) Fullscreen Hijack** | Tapping or autoplaying `<video>` without inline attributes launches Apple's fullscreen AVPlayer, hiding all form cues & dosage! | Always set `playsinline`, `webkit-playsinline`, `muted`, `autoplay`, `loop`, and `disableRemotePlayback` on `<video>`. |
| **iPhone `.mov` (HEVC / H.265) Uploaded by Physio** | Plays fine on iPhones, shows black screen or audio-only on budget Android phones (Xiaomi/Samsung/Vivo). | Server-side transcode EVERY uploaded clip to universal **H.264 (Main/Baseline profile, `yuv420p`) + AAC in MP4 with `-movflags +faststart`** so playback starts on byte 1. |
| **WhatsApp In-App Browser `100vh` Cutoff** | Bottom sticky `Prev / Next` bar gets clipped underneath WhatsApp's top header / iOS bottom toolbar. | Strictly use `min-height: 100dvh` (`dvh`, not `vh`) and `padding-bottom: max(12px, env(safe-area-inset-bottom))`. |
| **OEM Android Browsers (Mi Browser / Vivo / UC)** | Aggressively inject proprietary video overlay toolbars or block autoplay. | Render custom accessible Play/Pause overlay over `<video controls={false}>` with a clear fallback tap-to-play button if `video.play()` promise rejects. |

### 3. Slow 4G, Video Buffering & Zero-Bandwidth Fallbacks
- **Size Budget:** Target **`≤1.5–2.0 MB`** per 8–10 second looping clip (720p ~1.2 Mbps; serve a 480p ~500 kbps variant when `navigator.connection?.effectiveType` is `2g`/`3g` or `saveData` is true).
- **Text-First Progressive Rendering:** HTML, dosage numbers, DO/AVOID cues, and lightweight WebP poster frames (`<25 KB`) render in `<1s` **independently of video loading**.
- **Smart Sequential Preloading:** In Focus View, stream only Exercise `N`; once Exercise `N` reaches `canplaythrough`, prefetch Exercise `N+1` silently. Never preload all 10 videos simultaneously.
- **Graceful Stall Recovery:** If a video buffers for >5 seconds, display a calm non-blocking overlay (`"Slow connection · Tap to retry"`) while keeping the crisp demonstration poster frame (ideally **Start + End position** split-frame fallback for catalog exercises!) and full text instructions 100% usable.

### 4. Updating a Plan Next Week: Persistent Link vs. New Link? (Opinionated Decision)
**Decision: Use ONE persistent updating link per patient (`gophysio.app/p/<patient-token>`) — NEVER strand outdated plans on old URLs.**

- **Why a new URL per visit is clinically dangerous:** Ramesh starred his Week 1 WhatsApp message. In Week 2, Dr. Ananya progresses his rehab, removes 2 acute stretches, and adds 3 strengthening moves. If Week 2 creates a brand-new URL, Ramesh will inevitably tap his old starred Week 1 link by mistake and perform discontinued exercises.
- **How Persistent Updating Works:**
  1. Dr. Ananya opens Ramesh in her patient list → taps **`Edit / Update Plan`** → removes 2 exercises, adds 3 new ones, bumps reps from 10 to 15 → taps **`Update & Share on WhatsApp`**.
  2. The **exact same URL** updates immediately on the server.
  3. WhatsApp sends a fresh update message (*"Hi Ramesh, I've updated your plan for this week (3 new exercises). Same link: ..."*).
  4. On the patient's Routine Overview, a calm freshness pill shows **`Updated by Dr. Ananya · 12 Jan`**, and newly added exercises get a subtle **`NEW`** pill for 7 days so Ramesh instantly notices what changed!
  5. **Result:** Whether Ramesh taps his old starred link or today's message, he is **guaranteed** to see his clinically current routine.

### 5. Link Loss in Busy WhatsApp Chats (Zero-Login Resilience)
Without forcing an app install or account login, protect against lost links through three lightweight layers:
1. **In-Message Habit Cue:** Always include the `"Star ⭐ this message"` tip in the pre-filled WhatsApp share text.
2. **Subtle Footer Helper (Non-Blocking):** At the very bottom of Routine Overview (never a modal popup!), place a single quiet card: *"Coming back tomorrow? Star this link in WhatsApp or tap ⋮ → Add to Home Screen."*
3. **1-Tap Resend for Clinicians:** In the physiotherapist's patient list, put a 1-tap WhatsApp resend icon right on each patient row so responding to *"Doctor, I lost the link"* takes 2 seconds.

---

## 6. ASCII Wireframes & Layout Blueprints (3 Core MVP Screens)

### Screen 1A: Therapist Quick Builder (Mobile — Standing One-Handed Mode)

```text
+--------------------------------------------------+
| Go Physio      New Exercise Plan     [Patients]  |
+--------------------------------------------------+
| Patient Name *             WhatsApp (Optional)   |
| [ Ramesh Kulkarni       ]  [ +91 98201 44112  ]  |
+--------------------------------------------------+
| [🔍 Search exercises or your videos... ] [+ New] |
|                                                  |
| Templates: [Knee OA (6)] [Lumbar (7)] [Neck (5)] |
| Filter:    [All] [My Videos] [Back] [●Knee] [Hip]|
+--------------------------------------------------+
|  +----+  Heel Slides                     ( ✓ )   |
|  |img |  Lying · 2×10 · 5s hold                  |  <-- Tinted #F0FDFA
|  +----+                                          |      Full row tappable
|--------------------------------------------------|
|  +----+  Quad Sets (Towel Under Knee)    ( ✓ )   |
|  |img |  Lying · 3×10 · 5s hold · ★ Your Video   |  <-- Therapist library
|  +----+                                          |      ranked at top
|--------------------------------------------------|
|  +----+  Straight Leg Raise (SLR)        ( ✓ )   |
|  |img |  Lying · 3×10 · No hold                  |
|  +----+                                          |
|--------------------------------------------------|
|  +----+  Seated Knee Extension           (   )   |
|  |img |  Seated · 3×10 · 3s hold                 |
|  +----+                                          |
|--------------------------------------------------|
|  +----+  Mini Wall Squats                (   )   |
|  |img |  Standing · 3×10 · 5s hold               |
|  +----+                                          |
+==================================================+
|  [ 3 Selected ]          [ Review & Share  → ]   |  <-- Sticky thumb-zone
+==================================================+
```

### Screen 1B: Inline Custom Video Capture Drawer (Overlays Builder — Draft Preserved)

```text
+--------------------------------------------------+
|  [Dimmed Builder Underneath — 3 exercises saved] |
|==================================================|
|             ═══════  (Drag Handle)               |
|  Create Custom Exercise                    [ ✕ ] |
+--------------------------------------------------+
|  Exercise Name *                                 |
|  [ Seated Band External Rotation              ]  |  <-- Pre-filled from search
|                                                  |
|  Body Position (for patient grouping) *          |
|  [ Lying ]   [ ● Seated ]   [ Standing ]         |
|                                                  |
|  +--------------------------------------------+  |
|  | 🛡️ Tip: Demo this move yourself (don't     |  |
|  | film patients) so it's safe to reuse.      |  |
|  +--------------------------------------------+  |
|                                                  |
|  +--------------------------------------------+  |
|  |  [ 🎥 Record Video ]   [ 📁 From Gallery ] |  |
|  |     Recommended: 5–12 sec (auto-loops)     |  |
|  +--------------------------------------------+  |
|                                                  |
|  [✓] Save to My Library (autocompletes later)    |
|                                                  |
|  Key Form Cue (optional)                         |
|  [ Keep elbow gently tucked against your ribs ]  |
|                                                  |
|  Mistake to Avoid (optional)                     |
|  [ Don't shrug your shoulder toward your ear  ]  |
|                                                  |
|  [        Save & Add to Plan (Instant)        ]  |  <-- Uploads in background
+--------------------------------------------------+
```

---

### Screen 2: Patient Routine Overview (Mobile View-Only — WhatsApp In-App Browser)

```text
+--------------------------------------------------+
| ✕   gophysio.app                        ⋮   ↗   |  <-- WhatsApp Browser Chrome
+--------------------------------------------------+
|  Hi Ramesh 👋                                    |
|  Your Home Exercise Plan                         |
|  Prescribed by Dr. Ananya Deshmukh               |
|  [ Updated 12 Jan ]  ·  8 exercises · ~12 mins   |
+--------------------------------------------------+
|  ℹ️ Grouped by body position so you don't have    |
|     to keep getting up and down.                 |
|                                                  |
|  ── LYING ON BACK (4 exercises) ───────────────  |
|                                                  |
|  +--------------------------------------------+  |
|  | +------+  Heel Slides                  NEW |  |
|  | | [▶]  |  2 sets × 10 reps · Hold 5s     › |  |
|  | +------+  [ LEFT LEG ONLY ]                |  |
|  +--------------------------------------------+  |
|                                                  |
|  +--------------------------------------------+  |
|  | +------+  Quad Sets (Towel Under Knee)     |  |
|  | | [▶]  |  3 sets × 10 reps · Hold 5s     › |  |
|  | +------+  📝 Note from Dr. Ananya          |  |
|  +--------------------------------------------+  |
|                                                  |
|  +--------------------------------------------+  |
|  | +------+  Glute Bridge                     |  |
|  | | [▶]  |  3 sets × 10 reps · Hold 5s     › |  |
|  | +------+  Both sides                       |  |
|  +--------------------------------------------+  |
|                                                  |
|  ── SEATED (2 exercises) ──────────────────────  |
|                                                  |
|  +--------------------------------------------+  |
|  | +------+  Seated Knee Extension            |  |
|  | | [▶]  |  3 sets × 10 reps · Hold 3s     › |  |
|  | +------+  [ LEFT LEG ONLY ]                |  |
|  +--------------------------------------------+  |
|                                                  |
|  ── STANDING (2 exercises) ────────────────────  |
|  ...                                             |
|                                                  |
|  Tip: ⭐ Star this link in WhatsApp to find it   |
|  easily tomorrow.                                |
+==================================================+
|  [         ▶  Start Routine (1 of 8)          ]  |  <-- 56px Sticky CTA (100dvh)
+==================================================+
```

---

### Screen 3: Patient Active Exercise Focus View (3–5 Foot Hands-Free Execution Mode)

```text
+--------------------------------------------------+
| ← All Exercises     3 of 8     [ Lying on Back ] |  <-- 48px Orientation Bar
+--------------------------------------------------+
| +----------------------------------------------+ |
| |                                        [ ⤢ ] | |  <-- 42-46dvh Video Stage
| |                                              | |      Dark slate #0F172A
| |          [ LOOPING DEMO VIDEO ]              | |      Autoplay, Muted,
| |           (Tap anywhere: Pause)              | |      playsinline
| |                                              | |
| |  [ 0.5× Slow ]            [ 🔇 Tap Voice ]*  | |  <-- *Sound pill shown ONLY
| +----------------------------------------------+ |      if clip has voiceover
+--------------------------------------------------+
|  Glute Bridge                                    |  <-- 24px Bold (#0F172A)
|  Both sides · Do 1–2 times daily                 |
|                                                  |
|  +--------------------------------------------+  |
|  |      3             10             5 sec    |  |  <-- 28px Bold Numerals
|  |     SETS          REPS            HOLD     |  |      Readable from 4 feet!
|  +--------------------------------------------+  |
|                                                  |
|  [      ⏱  Start 5-Second Hold Timer          ]  |  <-- 52px Stateless Helper
|        (Gives 3s get-ready + gentle chime)       |      (Shown only if Hold > 0)
|                                                  |
|  +--------------------------------------------+  |
|  | 📝 Dr. Ananya's Note:                      |  |  <-- Shown above generic cues
|  | Lift only halfway if lower back feels tight|  |
|  +--------------------------------------------+  |
|                                                  |
|  SETUP                                           |
|  Lie on your back, knees bent, feet flat.        |
|                                                  |
|  DO THIS                                         |
|  ✅ Press heels down and lift hips smoothly.     |  <-- 18px Body, 1.5 line-height
|  ✅ Squeeze glutes gently; keep breathing.       |      Max 3 concise bullets
|                                                  |
|  AVOID THIS                                      |
|  ⚠️ Don't arch your lower back at the top.       |  <-- Warm amber/red card
|  ⚠️ Don't let your knees cave inward.            |      Max 2 critical mistakes
|                                                  |
|  Mild stretch is normal. Stop if sharp pain.     |
+==================================================+
|  [  ← Prev  ]   [      Next Exercise  →       ]  |  <-- 52px High-Contrast Bar
+==================================================+      Screen Wake Lock ACTIVE
```

---

## 7. Top 5 UX Traps That Would Sink Adoption (and Exact Fixes)

| # | The Trap | Why It Kills Adoption | Exact MVP Fix |
| :--- | :--- | :--- | :--- |
| **1** | **The "18,000-Exercise Swamp & Dosage Click-Tax"** | Physios have 25 seconds between patients. Bloated libraries with 14 duplicates of "Quad Set" and modal-per-exercise dosage forms push them straight back to paper. | Launch with a **curated 80–120 clinical core catalog**, 1-tap Protocol Templates, fuzzy clinical aliases (`SLR`, `VMO`), smart default dosages, and inline review steppers. |
| **2** | **Blocking Custom Video Uploads & Lost Draft State** | If recording a custom clip navigates away (wiping 8 ticked exercises) or freezes for 60s uploading a 50 MB 4K video over weak clinic Wi-Fi, physios will never record a second custom video. | Use an **overlay bottom sheet**, persist draft plans in IndexedDB, guide 5–12s looping clips, upload via **resumable background queue**, and allow sharing the link immediately while transcoding completes. |
| **3** | **Shrinking a Clinical PDF onto Mobile (10 Videos on One Page)** | Tiny 12–14px text, dense anatomical terms, 10 auto-playing videos crashing budget Android WebViews, and phones locking mid-hold cause seniors to give up in 2 days. | Enforce the **Overview → Focus View** two-screen split, 3–5 ft readable dosage numerals (`28px`), auto-group by body position, activate **Screen Wake Lock**, and keep cues to crisp DO/AVOID bullets. |
| **4** | **WhatsApp In-App Browser Video Breakage** | Missing `playsinline` triggers iOS fullscreen hijack; un-transcoded iPhone `.mov` HEVC clips show black screens on Android; `100vh` clips the bottom `Next` button under WhatsApp's chrome. | Transcode every clip server-side to **H.264 MP4 (`+faststart`)**, enforce `playsinline webkit-playsinline muted autoplay loop`, pair with WebP poster fallbacks, and use `100dvh` + safe-area insets. |
| **5** | **Stale Multi-Link Confusion & WhatsApp Privacy Leaks** | Generating a brand-new link on Week 2 leaves patients executing outdated Week 1 exercises from their starred chat; putting diagnoses in OpenGraph tags leaks PHI on lock screens. | Use **one persistent updating patient link** with an `"Updated [Date]"` badge + `NEW` tags; keep OG previews strictly generic (*"Your Exercise Plan from Dr. [Name]"*); remind physios not to film patients for reusable library clips. |

---

## 8. Design System Principles (Clinical Clarity Meets Senior Accessibility)

### 1. Color Semantics (Calm Daylight Rehab — Never Cold Hospital or Dark Gym)
| Token | Hex | Usage & Contrast Rationale |
| :--- | :--- | :--- |
| **Canvas Background** | `#F8FAFC` | Soft cool off-white reduces harsh glare for older eyes compared to pure `#FFFFFF`. |
| **Card Surface** | `#FFFFFF` | Clean elevation with subtle `1px` `#E2E8F0` border (don't rely on faint shadows alone for seniors). |
| **Primary Ink** | `#0F172A` | Deep slate (`16.8:1` contrast on white — exceeds WCAG AAA). |
| **Secondary Ink** | `#475569` | Muted labels/subtitles (`7.1:1` contrast on white — WCAG AAA). |
| **Clinical Primary (Teal)** | `#0F766E` | Primary CTAs, selected ticks, dosage emphasis (`5.4:1` with white text — WCAG AA Large/Bold). |
| **DO Cue (Safe Form)** | `#15803D` text/icon on `#F0FDF4` tint | Always paired with a checkmark icon (`✓`) — never color-only! |
| **AVOID Cue (Mistake)** | `#B45309` / `#991B1B` on `#FFFBEB` / `#FEF2F2` | Always paired with a warning triangle (`⚠`) — signals form correction without scary alarmism. |
| **Doctor Note Accent** | `#1D4ED8` border/label on `#EFF6FF` | Visually separates personalized clinical guidance from generic catalog text. |
| **Unilateral Side Alert** | `#6D28D9` / `#0F766E` high-contrast badge | Forces visual attention on **`LEFT ONLY`** / **`RIGHT ONLY`**. |

### 2. Typography Scale (Respect User Dynamic Font Scaling with `rem`)
Use a highly legible humanist sans-serif (`Inter`, `Plus Jakarta Sans`, or system `SF Pro` / `Roboto` for zero webfont latency on 3G):

| Element | Patient View (Senior / 3–5 ft) | Therapist Builder (Handheld / Dense) |
| :--- | :--- | :--- |
| **Hero Dosage Numerals** | `28px–32px` (`1.75–2rem`) ExtraBold | `15px` Bold (inline steppers) |
| **Exercise Title (Focus)** | `24px` (`1.5rem`) Bold, LH `1.25` | `15px–16px` SemiBold |
| **Section / Position Header** | `16px` Bold uppercase tracking `0.04em` | `13px` SemiBold uppercase |
| **Form Cues (DO / AVOID)** | **`18px` (`1.125rem`) Regular/Medium, LH `1.5`** | `14px` Regular |
| **Minimum Body Floor** | **`16px`** (zero sub-14px body text anywhere) | `13px` metadata floor |

### 3. Touch Targets, Spacing & Motion
- **Patient Touch Targets:** Minimum **`48×48px`** for all interactive controls; **`52–56px`** height for primary buttons (`Start Routine`, `Next Exercise`, `Start Hold Timer`). Maintain `≥12px` spacing between adjacent interactive elements to prevent arthritic/shaky mis-taps.
- **Therapist Touch Targets:** Full-row `64px` selection rows; primary action (`Review & Share`) pinned in bottom thumb zone (`≥52px` tall).
- **Reduced Motion (`prefers-reduced-motion`):** Disable UI slide/bounce transitions automatically; keep exercise demonstration video playback explicitly controllable via tap-to-pause and `0.5× Slow` toggle.

### 4. Phase 2 Architectural Readiness (Zero Phase 1 Visual Clutter)
To keep Phase 1 ultra-clean while ensuring Phase 2 slots in seamlessly without a redesign:
- **Patient Overview Header:** Keep clean in Phase 1; in Phase 2, add a simple segmented tab bar (`Prescribed by Dr. Ananya` | `My Added Exercises`) right beneath the header.
- **Focus View Footer:** Reserve logical placement above the `Prev / Next` bar for Phase 2's optional 1-tap `Mark Done` & `Pain Check (None / Mild / Sharp)` strip—**completely hidden in Phase 1**.
- **Data Model:** Attach `plan_version` and `updated_at` timestamps to every persistent patient token from Day 1 so both Phase 1's `"Updated [Date]"` / `NEW` badges and Phase 2's historical adherence logs work cleanly.
