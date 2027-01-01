# Go Physio — Starter Exercise Catalog & Protocol Templates

Curated outpatient physiotherapy starter dataset designed for **Go Physio**. Contains **90 high-frequency clinical home rehabilitation exercises** across 8 body regions (`exercises.json`) and **8 one-tap starter protocol templates** (`templates.json`).

---

## Files

| File | Contents |
| :--- | :--- |
| `exercises.json` | 90 global catalog exercises (`neck`: 10, `shoulder`: 14, `upper_back`: 8, `lower_back`: 14, `hip`: 12, `knee`: 14, `ankle_foot`: 10, `elbow_wrist_hand`: 8) |
| `templates.json` | 8 ready-to-use clinical starter routines referencing valid `exercise_id` values from `exercises.json` |

---

## Exercise Schema (`exercises.json`)

```json
{
  "id": "knee_straight_leg_raise",
  "name": "Straight Leg Raise",
  "aliases": ["SLR", "quad raise", "supine leg lift"],
  "body_region": "knee",
  "body_region_label": "Knee",
  "goal": "strength",
  "position": "lying_on_back",
  "position_label": "Lying on Back",
  "equipment": ["none"],
  "side_type": "unilateral",
  "default_prescription": {
    "sets": 3,
    "reps": 10,
    "hold_seconds": 5,
    "frequency_per_day": 2,
    "side_label": "Affected leg"
  },
  "instructions": [
    "Lie on your back with your unaffected knee bent (foot flat) and your affected leg completely straight.",
    "First tighten the front of your thigh to lock your knee straight, then slowly lift the straight leg up to the height of your opposite bent knee.",
    "Hold steadily at the top, then lower slowly back down with control."
  ],
  "common_mistakes": [
    "Bending the knee slightly while lifting (quad lag) — keep the thigh tight and knee locked straight.",
    "Arching your lower back off the bed or lifting the leg way past the opposite knee."
  ],
  "stop_if": "Sharp pain in the knee joint, groin, or lower back.",
  "video_url": null,
  "thumbnail_url": null,
  "video_search_query": "physiotherapy straight leg raise SLR knee exercise proper form",
  "media_source": "pending_recording_or_embed",
  "source": "global_catalog"
}
```

### Enum Values
- **`body_region`**: `neck`, `shoulder`, `upper_back`, `lower_back`, `hip`, `knee`, `ankle_foot`, `elbow_wrist_hand`
- **`goal`**: `mobility`, `stretching`, `strength`, `stability`, `balance`, `nerve_glide`
- **`position`**: `sitting`, `standing`, `lying_on_back`, `lying_on_stomach`, `lying_on_side`, `hands_and_knees`, `half_kneeling`
- **`side_type`**: `unilateral` (e.g., Left/Right leg or arm), `bilateral` (both sides together), `alternating` (alternating left & right)
- **`media_source`**: `pending_recording_or_embed` (global starter clips awaiting verified recording/embed), `curated_embed`, or `therapist_upload`
- **`source`**: `global_catalog` or `therapist_custom`

> **Media Policy:** `video_url` and `thumbnail_url` are intentionally `null` in the starter JSON until real, verified recordings or licensed embeds are attached. `video_search_query` provides an exact lookup key for sourcing or recording reference demos.

---

## Template Schema (`templates.json`)

Each template defines a 1-tap starter routine for physiotherapists. Items in `exercises` reference `exercises.json` by `exercise_id`, include an `order` (grouped thoughtfully by body position to minimize floor/standing transitions), and optionally specify a `prescription_override` (`null` means inherit `default_prescription` verbatim; an object overrides only the listed dosage keys).

```json
{
  "id": "template_knee_rehab_phase_1",
  "name": "Knee Rehab — Post-Op / Osteoarthritis Phase 1",
  "primary_body_region": "knee",
  "primary_body_region_label": "Knee",
  "description": "All-lying foundational knee routine...",
  "estimated_duration_minutes": 12,
  "clinical_note": "Can be performed entirely on a firm bed or mat.",
  "exercises": [
    {
      "exercise_id": "knee_straight_leg_raise",
      "order": 6,
      "prescription_override": {
        "sets": 2,
        "reps": 10,
        "hold_seconds": 3
      }
    }
  ]
}
```

---

## UI Field Mapping (Patient View vs. Therapist View)

To keep the patient experience ultra-clean (MVP Phase 1 WhatsApp link view), only a small subset of fields should be rendered on the initial exercise card:

### 1. Minimalist Patient Card (Always Visible)
- **`name`** — Clear plain-English exercise title
- **Prescribed `side_label`** — e.g., `Left leg`, `Right shoulder`, `Both sides` (customized by therapist from `default_prescription.side_label` using `side_type`)
- **Prescribed `sets` & `reps`** — e.g., `3 sets × 10 reps`
- **Prescribed `hold_seconds`** — Shown only when `> 0` (e.g., `5 sec hold`)
- **`Play Video` button** — Opens the demo sheet/modal using `video_url` (or falls back to step-by-step instructions if video is still pending)
- *(Optional subtle section grouping)* **`position_label`** — Lets the UI group exercises by `Lying on Back`, `Sitting`, `Standing`, etc.

### 2. Expanded "Play Video" Sheet / Modal (Shown on Tap)
- **`video_url` / `thumbnail_url`** — Demonstration video player
- **`instructions`** — Short, scannable step-by-step form cues
- **`common_mistakes`** — "Avoid these mistakes" callouts so patients don't drift into poor form
- **`stop_if`** — Safety stop rule (highlighted gently below the cues)
- **`default_prescription.frequency_per_day`** *(or prescribed frequency)* — e.g., `2× per day`

### 3. Therapist-Only Search, Filter & Builder Fields (Hidden from Patient)
- **`id`** — Stable lookup key for plans and templates
- **`aliases`** — Clinical shorthand autocomplete (e.g., typing `SLR`, `SAQ`, `TKE`, `McKenzie`, `Codman`, `PPT`, `LAQ`)
- **`body_region` / `body_region_label`** — Region filter pills
- **`goal`** — Clinical goal filter (`mobility`, `strength`, `stretching`, `stability`, `balance`, `nerve_glide`)
- **`position`** — Position filter / automatic routine sorting
- **`equipment`** — Equipment tags (`none`, `resistance_band`, `towel`, `wall`, `chair`, etc.)
- **`side_type`** — Drives whether the builder shows a Left/Right/Both toggle for that exercise
- **`default_prescription`** — Pre-fills dosage inputs for 1-tap prescription speed
- **`video_search_query` & `media_source`** — Internal media pipeline status
- **`source`** — Distinguishes global catalog items from the therapist's private library

---

## Plugging In Therapist-Recorded Custom Videos (`source: "therapist_custom"`)

When a physiotherapist creates an exercise on the fly (e.g., tapping **+ Create "[Name]"** and recording a short clip on their phone), store it using the **exact same exercise object shape**, setting `source: "therapist_custom"`, `media_source: "therapist_upload"`, and optional `therapist_id` / `clinic_id` metadata:

```json
{
  "id": "custom_th123_band_ankle_eversion_seated",
  "name": "Seated Band Ankle Turn-Out",
  "aliases": ["peroneal band", "ankle eversion"],
  "body_region": "ankle_foot",
  "body_region_label": "Ankle & Foot",
  "goal": "strength",
  "position": "sitting",
  "position_label": "Sitting",
  "equipment": ["resistance_band"],
  "side_type": "unilateral",
  "default_prescription": {
    "sets": 3,
    "reps": 12,
    "hold_seconds": 2,
    "frequency_per_day": 1,
    "side_label": "Affected foot"
  },
  "instructions": [
    "Loop the band around your forefoot and anchor it under your opposite foot.",
    "Turn the outer edge of your foot smoothly outward against the band, then return slowly."
  ],
  "common_mistakes": [
    "Rolling the whole knee outward instead of isolating the ankle."
  ],
  "stop_if": "Sharp pain along the outer ankle bone.",
  "video_url": "https://cdn.gophysio.app/therapists/th123/band-ankle-eversion.mp4",
  "thumbnail_url": "https://cdn.gophysio.app/therapists/th123/band-ankle-eversion.jpg",
  "video_search_query": null,
  "media_source": "therapist_upload",
  "source": "therapist_custom",
  "therapist_id": "th123"
}
```

Because custom exercises share the exact same schema as `global_catalog` entries, the autocomplete search bar, patient card renderer, and video player work seamlessly across both libraries with zero branching logic.
