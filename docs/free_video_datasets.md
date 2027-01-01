# Go Physio — Free Exercise Datasets with Videos / Animations

A curated list of free, open-access exercise datasets that bundle actual **MP4 videos, GIFs, or 3D/vector animations**—including real-world licensing caveats for commercial apps.

---

## 1. Best Free App-Ready Datasets (JSON + Videos / GIFs / Animations)

| Dataset | Media Included | Coverage | License & Caveat | Link |
| :--- | :--- | :--- | :--- | :--- |
| **MoveKit Exercise Database** | Looping **3D MP4 animations** + WebP posters | ~700 strength, mobility & bodyweight moves | **Metadata:** CC BY 4.0. **Videos:** Free 480p clips are watermarked previews; unwatermarked HD MP4s require a paid pack. | [GitHub](https://github.com/movekit-dev/exercise-database) · [Hugging Face](https://huggingface.co/datasets/movekit/exercise-database) |
| **OpenGym3D** | **3D Blender-rendered loops** & GLB pose packs | Core gym & bodyweight movements | **CC0** (public domain motion assets) — cleanest commercial license, zero copyright risk. | [GitHub (`AssiamahS/opengym3d`)](https://github.com/AssiamahS/opengym3d) |
| **RepDB Exercise Dataset** | **512×512 clean illustrations / animations** | Hundreds of movements + EN/DE/ES cues | Free tier permits personal & commercial use **with attribution**. | [Hugging Face (`RepDB/exercise-dataset`)](https://huggingface.co/datasets/RepDB/exercise-dataset) · [GitHub](https://github.com/RepDB/exercise-images) |
| **ExerciseDB Mirrors** (`ExerciseGymGifsDB` / `hasaneyldrm/exercises-dataset`) | **1,300–1,500+ looping GIFs** via jsDelivr CDN | Broad fitness, stretching & bodyweight | **Prototype-only caution:** JSON is open, but underlying GIFs often originate from third-party mirrors—verify rights before commercial launch. | [ExerciseGymGifsDB](https://github.com/JahelCuadrado/ExerciseGymGifsDB) · [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) |
| **wger** | Community-contributed **images & SVG diagrams** | Broad fitness/mobility + multilingual REST API | **Creative Commons** — legally safe for zero-budget commercial apps with attribution. | [GitHub (`wger-project/wger`)](https://github.com/wger-project/wger) |

---

## 2. Academic Physiotherapy & Clinical Rehab Datasets (Not Patient-Ready)

Pure open-access *physiotherapy* datasets exist, but they are designed for **AI pose estimation**, not patient instruction:
- **IntelliRehabDS** ([Zenodo](https://zenodo.org/record/4610859), CC BY 4.0) — 3D skeleton coordinates + depth maps of rehab patients.
- **KIMORE & UI-PRMD** — Kinect/Vicon joint angles and lab RGB-D streams for ML research.
- **Qualcomm QEVD** — 148+ real-human MP4 clips with form errors, **research/academic license only** (not commercial).

---

## 3. Honest Gap Assessment for Go Physio's 90-Exercise Catalog

- **What free datasets cover (~35–45% of your 90 exercises):** General mobility, stretching, and bodyweight moves (glute bridges, bird-dog, cat-cow, calf raises, mini squats, clamshells, hamstring stretches, planks).
- **What free datasets miss (~55–65%):** Pure clinical physiotherapy movements (chin tucks, Codman's shoulder pendulums, heel slides, McKenzie press-ups, towel scrunches, nerve glides, isometric neck/quad sets).
- **Smartest zero-budget MVP mix:** Pull clean animations/GIFs from **OpenGym3D / RepDB / MoveKit** for the ~35–40 overlapping moves, and fill the remaining clinical rehab moves with **YouTube embeds** (or short physio-recorded clips).
