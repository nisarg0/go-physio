# Go Physio — Exercise Video Sourcing Comparison (One-Pager)

**Decision:** How to populate playable demonstration videos for the 90-exercise starter catalog (`data/exercises.json`) for a WhatsApp-first, view-only mobile web MVP.

---

## Side-by-Side Comparison

| Criteria | 1. Curated YouTube Embeds | 2. Self-Recorded with a Physio | 3. Licensed / Stock Rehab Library | 4. Consistent Illustrated / Animated Loops |
| :--- | :--- | :--- | :--- | :--- |
| **Upfront Cost (90 clips)** | **₹0 / $0** | **Low–Medium** (~₹15k–₹40k / $200–$500 for 1–2 shoot days + tripod/mic) | **Medium–High** ($500–$3,000+ one-time or recurring license) | **Low–Medium** (~₹10k–₹35k / $150–$450 for custom/AI-assisted set) |
| **Time to Launch** | **1–2 days** (fastest) | **1–2 weeks** (shoot + trim into 8–10s loops) | **3–5 days** (purchase + map to IDs) | **1–2 weeks** (generate/review anatomically accurate frames) |
| **WhatsApp Browser UX** | **Weak** — pre-roll ads, YouTube UI clutter, "related videos" distraction, no native silent auto-loop | **Best** — instant `<2 MB` H.264 MP4 silent auto-loop, `0.5×` slow-mo, zero ads | **Good** — self-hosted MP4 loops, zero ads (check file sizes) | **Very Good** — ultra-lightweight (`<300 KB` WebP/Lottie/MP4), crisp silhouette from 4 ft |
| **Form Accuracy & Visual Consistency** | **Mixed** — different instructors, angles, lengths (some 3–5 min long) | **Highest** — uniform framing, exact angles, clinician-verified form | **High** — professionally shot, though clinical style may not match every physio | **Medium** — needs strict physio QA so joint angles/posture aren't anatomically wrong |
| **Commercial & Legal Risk** | **Medium** — YouTube ToS allows standard embeds, but creators can disable embedding or delete videos anytime | **Zero** — 100% owned IP (with a simple talent/clinic release) | **Low** — clean if commercial app redistribution is explicitly in the license | **Low** — owned IP if commissioned or generated with commercial-rights tools |
| **Hosting & Bandwidth Cost** | **₹0** (hosted by YouTube) | **Very Low** (~₹0–₹500/mo on Cloudflare R2 / Bunny CDN for `<2 MB` clips) | **Very Low** (Cloudflare R2 / CDN) | **Near Zero** (tiny files) |
| **Maintenance Risk** | **High** — broken/deleted/private links require monitoring | **Very Low** — permanent assets | **Low** — subject to license renewal terms | **Very Low** — permanent assets |

---

## Key Trade-Offs in Plain English

1. **Curated YouTube Embeds:** Unbeatable for **validating the MVP this week at ₹0**, especially when paired with a single "Play Video" button. Weakest for polish because YouTube ads and 4-minute talking intros frustrate older patients mid-exercise.
2. **Self-Recorded with a Local Physio:** **Gold standard for a paid doctor-facing product.** Two half-day shoots with a physio on a clean neutral backdrop produce 90 crisp 8–10 second silent loops that you own forever—and double as your first clinic design partner.
3. **Licensed / Stock Rehab Library:** Fast path to ad-free real-human videos without organizing a shoot, but commercial redistribution licenses can get expensive and rarely cover every niche physio variation.
4. **Illustrated / Animated Loops:** Tiny file sizes and ultra-clean visual clarity on slow 4G, great for simple stretches, though trickier to get subtle 3D joint alignment right without a physio reviewing each frame.

---

## Recommended Path for Go Physio

- **Week 1 (Validate MVP Now):** Use **Curated YouTube Embeds** (short, clean <60s demos) for the ~30 exercises in the 8 starter templates + allow **inline therapist custom video recording** from day one. Zero cost, ships immediately.
- **Month 1–2 (Before Scaling Paid Clinics):** Partner with **1–2 early-adopter physiotherapists** to film 90 uniform 8–10 second silent loops (giving them free lifetime clinic access in exchange), hosted as `<2 MB` H.264 MP4s on Cloudflare R2.
- **Fallback / Hybrid:** Keep therapist custom video uploads always available for any edge-case exercise outside the 90-exercise core.
