/**
 * Go Physio — Hardened Main Application Controller (v4)
 * - Zero innerHTML with untrusted inputs (DOM XSS hardened)
 * - Searchable 12-Template Quick Rehab Packets + Individual Catalog Mixing
 * - Bulk Side Switcher, Clinical Hold Presets, Android Back-Button Modal Handling,
 *   Wake Lock Re-Acquisition, 10-Digit Indian WhatsApp Phone Normalization
 */

(function () {
  const CATALOG = Array.isArray(window.GO_PHYSIO_EXERCISES) ? window.GO_PHYSIO_EXERCISES : [];
  const TEMPLATES = Array.isArray(window.GO_PHYSIO_TEMPLATES) ? window.GO_PHYSIO_TEMPLATES : [];
  const Codec = window.GoPhysioCodec;
  const Engine = window.GoPhysioEngine;

  const LS_DOCTOR_NAME = "gophysio_doctor_name_v1";
  const LS_DOCTOR_PHONE = "gophysio_doctor_phone_v1";
  const LS_RECENT_PLANS = "gophysio_recent_plans_v2";
  const RECENT_TTL_MS = 24 * 60 * 60 * 1000;
  const HOLD_PRESETS = [0, 3, 5, 10, 15, 20, 30, 45, 60];

  const POSITION_ORDER = Object.assign(Object.create(null), {
    lying_on_back: 1,
    lying_on_side: 2,
    lying_on_stomach: 3,
    sitting: 4,
    standing: 5
  });

  // ==================== STATE ====================
  let currentCategory = "all";
  let searchQuery = "";
  let templateQuery = "";
  let showAllTemplates = false;
  let selectedItems = []; // [{ id, sets, reps, hold, side, note }]

  // Video Modal State
  let modalItems = [];
  let modalIndex = 0;
  let modalPlayer = null;
  let modalPlaying = true;
  let modalSpeed = 1.0;
  let modalGuides = true;
  let modalOpen = false;
  let pushedModalHistory = false;
  let wakeLockSentinel = null;

  // ==================== DOM REFS ====================
  const doctorView = document.getElementById("doctorView");
  const patientView = document.getElementById("patientView");
  const invalidView = document.getElementById("invalidView");

  const patientNameInput = document.getElementById("patientNameInput");
  const doctorNameInput = document.getElementById("doctorNameInput");
  const doctorPhoneInput = document.getElementById("doctorPhoneInput");
  const recentPatientsWrap = document.getElementById("recentPatientsWrap");
  const recentPatientsList = document.getElementById("recentPatientsList");
  const clearRecentBtn = document.getElementById("clearRecentBtn");

  const templateSearchInput = document.getElementById("templateSearchInput");
  const templateCountLabel = document.getElementById("templateCountLabel");
  const templateGrid = document.getElementById("templateGrid");

  const catAll = document.getElementById("catAll");
  const catShoulder = document.getElementById("catShoulder");
  const catKnee = document.getElementById("catKnee");
  const searchInput = document.getElementById("searchInput");
  const catalogList = document.getElementById("catalogList");

  const selectedPlanSection = document.getElementById("selectedPlanSection");
  const selectedCountHeader = document.getElementById("selectedCountHeader");
  const bulkSideBar = document.getElementById("bulkSideBar");
  const bulkLeftBtn = document.getElementById("bulkLeftBtn");
  const bulkRightBtn = document.getElementById("bulkRightBtn");
  const bulkBothBtn = document.getElementById("bulkBothBtn");
  const emptyPlanState = document.getElementById("emptyPlanState");
  const selectedList = document.getElementById("selectedList");
  const clearPlanBtn = document.getElementById("clearPlanBtn");
  const generatedLinkCard = document.getElementById("generatedLinkCard");
  const generatedLinkText = document.getElementById("generatedLinkText");

  const jumpSelectedBtn = document.getElementById("jumpSelectedBtn");
  const stickyCount = document.getElementById("stickyCount");
  const stickyPatientPreview = document.getElementById("stickyPatientPreview");
  const stickyJumpHint = document.getElementById("stickyJumpHint");
  const previewPatientBtn = document.getElementById("previewPatientBtn");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const whatsappShareBtn = document.getElementById("whatsappShareBtn");

  // Patient View Refs
  const patientDoctorLine = document.getElementById("patientDoctorLine");
  const patientNameHeading = document.getElementById("patientNameHeading");
  const patientSummaryMeta = document.getElementById("patientSummaryMeta");
  const patientDoctorActions = document.getElementById("patientDoctorActions");
  const callDoctorBtn = document.getElementById("callDoctorBtn");
  const waDoctorBtn = document.getElementById("waDoctorBtn");
  const patientExerciseCards = document.getElementById("patientExerciseCards");
  const goToBuilderBtn = document.getElementById("goToBuilderBtn");

  // Modal Refs
  const videoModal = document.getElementById("videoModal");
  const videoScrollBody = document.getElementById("videoScrollBody");
  const modalStageTapArea = document.getElementById("modalStageTapArea");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalStepMeta = document.getElementById("modalStepMeta");
  const modalExTitle = document.getElementById("modalExTitle");
  const modalPhaseDot = document.getElementById("modalPhaseDot");
  const modalPhaseLabel = document.getElementById("modalPhaseLabel");
  const modalPhaseBadge = document.getElementById("modalPhaseBadge");
  const modalSvgStage = document.getElementById("modalSvgStage");
  const modalCycleBar = document.getElementById("modalCycleBar");
  const modalBigDosage = document.getElementById("modalBigDosage");
  const modalSideBadge = document.getElementById("modalSideBadge");
  const modalDoctorNote = document.getElementById("modalDoctorNote");
  const modalPlayBtn = document.getElementById("modalPlayBtn");
  const modalSpeedBtn = document.getElementById("modalSpeedBtn");
  const modalGuideBtn = document.getElementById("modalGuideBtn");
  const modalNavRow = document.getElementById("modalNavRow");
  const modalPrevBtn = document.getElementById("modalPrevBtn");
  const modalNextBtn = document.getElementById("modalNextBtn");
  const modalCueDoList = document.getElementById("modalCueDoList");
  const modalCueAvoidList = document.getElementById("modalCueAvoidList");
  const modalStopIf = document.getElementById("modalStopIf");

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  // ==================== SAFE DOM HELPERS ====================
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2400);
  }

  function getCatalogById(id) {
    return CATALOG.find((e) => e.id === id) || null;
  }

  function sideChoicesFor(ex) {
    return ex.body_region === "shoulder"
      ? ["Right shoulder", "Left shoulder", "Both sides"]
      : ["Right leg", "Left leg", "Both legs"];
  }

  function defaultSideFor(ex) {
    if (ex.side_type === "bilateral") {
      return ex.body_region === "knee" ? "Both legs" : "Both sides";
    }
    return ex.body_region === "shoulder" ? "Right shoulder" : "Right leg";
  }

  function stepHoldPreset(current, dir) {
    const cur = Number(current) || 0;
    if (dir > 0) {
      for (let i = 0; i < HOLD_PRESETS.length; i++) {
        if (HOLD_PRESETS[i] > cur) return HOLD_PRESETS[i];
      }
      return HOLD_PRESETS[HOLD_PRESETS.length - 1];
    }
    for (let i = HOLD_PRESETS.length - 1; i >= 0; i--) {
      if (HOLD_PRESETS[i] < cur) return HOLD_PRESETS[i];
    }
    return 0;
  }

  function formatDosage(item) {
    const parts = [];
    if (item.sets && item.reps) parts.push(`${item.sets} sets × ${item.reps} reps`);
    else if (item.reps) parts.push(`${item.reps} reps`);
    if (item.hold && item.hold > 0) parts.push(`${item.hold} sec hold`);
    return parts.join(" · ");
  }

  function formatEquipment(eqArr) {
    const clean = (eqArr || []).filter((e) => e && e !== "none");
    if (!clean.length) return "";
    return "Needs: " + clean.map((e) => e.replace(/_/g, " ")).join(", ");
  }

  /**
   * Normalize phone for WhatsApp `wa.me/<digits>` (auto-prepends India `91` for local 10-digit numbers).
   */
  function toWhatsAppDigits(rawPhone) {
    let digits = String(rawPhone || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("0")) {
      digits = digits.slice(1);
    }
    if (digits.length === 10) {
      return "91" + digits;
    }
    if (digits.length >= 11 && digits.length <= 15) {
      return digits;
    }
    return "";
  }

  // ==================== STORAGE (VALIDATED + 24H TTL) ====================
  function loadDoctorPrefs() {
    try {
      const savedDoc = localStorage.getItem(LS_DOCTOR_NAME);
      if (savedDoc) doctorNameInput.value = Codec.sanitizeText(savedDoc, 60);
      const savedPhone = localStorage.getItem(LS_DOCTOR_PHONE);
      if (savedPhone) doctorPhoneInput.value = Codec.sanitizeText(savedPhone, 20);
    } catch (_) {}
  }

  function saveDoctorPrefs() {
    try {
      localStorage.setItem(LS_DOCTOR_NAME, Codec.sanitizeText(doctorNameInput.value, 60));
      localStorage.setItem(LS_DOCTOR_PHONE, Codec.sanitizeText(doctorPhoneInput.value, 20));
    } catch (_) {}
  }

  function getRecentPlans() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_RECENT_PLANS) || "[]");
      if (!Array.isArray(parsed)) return [];
      const now = Date.now();
      return parsed
        .filter((p) => p && typeof p === "object" && typeof p.patientName === "string" && Array.isArray(p.items) && (!p.savedAt || now - p.savedAt < RECENT_TTL_MS))
        .slice(0, 8);
    } catch (_) {
      return [];
    }
  }

  function saveRecentPlan(plan) {
    try {
      const cleanItems = plan.items
        .map((it) => {
          const ex = getCatalogById(it.id);
          if (!ex) return null;
          return {
            id: ex.id,
            sets: Codec.clampInt(it.sets, 1, 20, 3),
            reps: Codec.clampInt(it.reps, 1, 50, 10),
            hold: Codec.clampInt(it.hold, 0, 120, 0),
            side: sideChoicesFor(ex).includes(it.side) ? it.side : defaultSideFor(ex),
            note: Codec.sanitizeText(it.note, 120)
          };
        })
        .filter(Boolean);

      const list = getRecentPlans().filter(
        (p) => p.patientName.toLowerCase() !== plan.patientName.toLowerCase()
      );
      list.unshift({
        patientName: Codec.sanitizeText(plan.patientName, 60),
        items: cleanItems,
        savedAt: Date.now()
      });
      localStorage.setItem(LS_RECENT_PLANS, JSON.stringify(list.slice(0, 8)));
      renderRecentPatients();
    } catch (_) {}
  }

  function renderRecentPatients() {
    const list = getRecentPlans();
    recentPatientsList.textContent = "";
    if (!list.length) {
      recentPatientsWrap.classList.add("hidden");
      return;
    }
    recentPatientsWrap.classList.remove("hidden");
    list.forEach((entry) => {
      const btn = el("button", "pill", `${entry.patientName} (${entry.items.length})`);
      btn.type = "button";
      btn.addEventListener("click", () => {
        patientNameInput.value = entry.patientName;
        selectedItems = entry.items
          .map((it) => {
            const ex = getCatalogById(it.id);
            if (!ex) return null;
            return {
              id: ex.id,
              sets: Codec.clampInt(it.sets, 1, 20, 3),
              reps: Codec.clampInt(it.reps, 1, 50, 10),
              hold: Codec.clampInt(it.hold, 0, 120, 0),
              side: sideChoicesFor(ex).includes(it.side) ? it.side : defaultSideFor(ex),
              note: Codec.sanitizeText(it.note, 120)
            };
          })
          .filter(Boolean);
        renderCatalog();
        renderSelectedPlan();
        showToast(`Loaded ${entry.patientName}'s plan`);
      });
      recentPatientsList.appendChild(btn);
    });
  }

  // ==================== 2A. SEARCHABLE QUICK TEMPLATES ====================
  function applyTemplate(tpl) {
    const existingIds = new Set(selectedItems.map((i) => i.id));
    let added = 0;
    (tpl.exercises || []).forEach((ref) => {
      if (existingIds.has(ref.exercise_id)) return;
      const ex = getCatalogById(ref.exercise_id);
      if (!ex) return;
      const rx = ex.default_prescription || {};
      selectedItems.push({
        id: ex.id,
        sets: ref.sets != null ? ref.sets : (rx.sets || 3),
        reps: ref.reps != null ? ref.reps : (rx.reps || 10),
        hold: ref.hold != null ? ref.hold : (rx.hold_seconds || 0),
        side: defaultSideFor(ex),
        note: ""
      });
      existingIds.add(ex.id);
      added++;
    });
    renderCatalog();
    renderSelectedPlan();
    showToast(added > 0 ? `Added ${added} exercises from "${tpl.name}"` : `All exercises from "${tpl.name}" already in plan`);
  }

  function renderTemplates() {
    const q = templateQuery.trim().toLowerCase();
    const matches = TEMPLATES.filter((tpl) => {
      if (!q) return true;
      const haystack = [tpl.name, tpl.stage || "", tpl.description || "", tpl.body_region, ...(tpl.tags || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    templateCountLabel.textContent = `${matches.length} template${matches.length === 1 ? "" : "s"}`;
    templateGrid.textContent = "";

    if (!matches.length) {
      const empty = el("div", null, "No matching rehab templates. Try searching 'TKR', 'ACL', 'OA', 'thawing', or 'rotator cuff'.");
      empty.style.cssText = "padding: 12px; text-align: center; color: var(--muted-foreground); font-size: 13px;";
      templateGrid.appendChild(empty);
      return;
    }

    const visible = (q || showAllTemplates) ? matches : matches.slice(0, 4);
    visible.forEach((tpl) => {
      const card = el("button", "template-card");
      card.type = "button";

      const left = el("div");
      left.style.minWidth = "0";

      const titleRow = el("div", "template-card-title");
      if (tpl.stage) {
        titleRow.appendChild(el("span", "template-stage-tag", tpl.stage));
      }
      titleRow.appendChild(document.createTextNode(tpl.name));

      const desc = el("div", "template-card-desc", `${tpl.exercises.length} exercises · ${tpl.description}`);
      left.appendChild(titleRow);
      left.appendChild(desc);

      const addPill = el("span", "btn btn-sm btn-primary", "+ Add");
      addPill.style.flexShrink = "0";

      card.appendChild(left);
      card.appendChild(addPill);
      card.addEventListener("click", () => applyTemplate(tpl));
      templateGrid.appendChild(card);
    });

    if (!q && matches.length > 4) {
      const moreBtn = el(
        "button",
        "btn btn-sm",
        showAllTemplates ? "Show fewer templates ▲" : `Show all ${matches.length} rehab templates ▼`
      );
      moreBtn.type = "button";
      moreBtn.addEventListener("click", () => {
        showAllTemplates = !showAllTemplates;
        renderTemplates();
      });
      templateGrid.appendChild(moreBtn);
    }
  }

  // ==================== 2B. INDIVIDUAL EXERCISE CATALOG ====================
  function toggleExerciseSelection(exId) {
    const idx = selectedItems.findIndex((i) => i.id === exId);
    if (idx >= 0) {
      selectedItems.splice(idx, 1);
    } else {
      const ex = getCatalogById(exId);
      if (!ex) return;
      const rx = ex.default_prescription || {};
      selectedItems.push({
        id: ex.id,
        sets: rx.sets || 3,
        reps: rx.reps || 10,
        hold: rx.hold_seconds || 0,
        side: defaultSideFor(ex),
        note: ""
      });
    }
    renderCatalog();
    renderSelectedPlan();
  }

  function renderCatalog() {
    const q = searchQuery.trim().toLowerCase();
    const selectedSet = new Set(selectedItems.map((i) => i.id));

    const filtered = CATALOG.filter((ex) => {
      if (currentCategory !== "all" && ex.body_region !== currentCategory) return false;
      if (!q) return true;
      const haystack = [ex.name, ex.body_region_label, ex.position_label, ...(ex.aliases || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    catalogList.textContent = "";
    if (!filtered.length) {
      const empty = el("div", null, "No matching exercises found.");
      empty.style.cssText = "padding: 16px; text-align: center; color: var(--muted-foreground); font-size: 14px;";
      catalogList.appendChild(empty);
      return;
    }

    filtered.forEach((ex) => {
      const isSelected = selectedSet.has(ex.id);
      const rx = ex.default_prescription || {};

      const row = el("div", `ex-pick-row${isSelected ? " selected" : ""}`);
      row.setAttribute("role", "checkbox");
      row.setAttribute("aria-checked", String(isSelected));
      row.tabIndex = 0;

      const check = el("div", "check-circle", isSelected ? "✓" : "");
      const info = el("div", "ex-pick-info");
      info.appendChild(el("div", "ex-pick-name", ex.name));
      info.appendChild(
        el(
          "div",
          "ex-pick-meta",
          `${ex.body_region_label} · ${ex.position_label} · ${rx.sets || 3}×${rx.reps || 10}${rx.hold_seconds ? ` · ${rx.hold_seconds}s hold` : ""}`
        )
      );

      const previewBtn = el("button", "btn btn-sm", "▶");
      previewBtn.type = "button";
      previewBtn.setAttribute("aria-label", `Preview ${ex.name}`);
      previewBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openVideoModal([{
          id: ex.id,
          name: ex.name,
          sets: rx.sets || 3,
          reps: rx.reps || 10,
          hold: rx.hold_seconds || 0,
          side: defaultSideFor(ex),
          note: "",
          instructions: ex.instructions || [],
          common_mistakes: ex.common_mistakes || [],
          stop_if: ex.stop_if || ""
        }], 0);
      });

      row.appendChild(check);
      row.appendChild(info);
      row.appendChild(previewBtn);

      row.addEventListener("click", () => toggleExerciseSelection(ex.id));
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleExerciseSelection(ex.id);
        }
      });

      catalogList.appendChild(row);
    });
  }

  // ==================== 3. SELECTED PLAN & DOSAGE REVIEW ====================
  function updateHeaderAndLinkOnly() {
    selectedCountHeader.textContent = String(selectedItems.length);
    stickyCount.textContent = `${selectedItems.length} exercise${selectedItems.length === 1 ? "" : "s"}`;
    const pName = patientNameInput.value.trim();
    stickyPatientPreview.textContent = pName ? ` · ${pName}` : "";
    stickyJumpHint.classList.toggle("hidden", !selectedItems.length);
    return updateGeneratedLinkPreview();
  }

  function makeStepper(labelText, getVal, onStep) {
    const box = el("div", "stepper-box");
    box.appendChild(el("span", "stepper-label", labelText));
    const row = el("div", "stepper-row");

    const minus = el("button", "step-btn", "−");
    minus.type = "button";
    const valSpan = el("span", "step-val", getVal());
    const plus = el("button", "step-btn", "+");
    plus.type = "button";

    minus.addEventListener("click", () => {
      onStep(-1);
      valSpan.textContent = getVal();
      updateHeaderAndLinkOnly();
    });
    plus.addEventListener("click", () => {
      onStep(1);
      valSpan.textContent = getVal();
      updateHeaderAndLinkOnly();
    });

    row.appendChild(minus);
    row.appendChild(valSpan);
    row.appendChild(plus);
    box.appendChild(row);
    return box;
  }

  function renderSelectedPlan() {
    updateHeaderAndLinkOnly();
    selectedList.textContent = "";

    if (!selectedItems.length) {
      emptyPlanState.classList.remove("hidden");
      bulkSideBar.classList.add("hidden");
      generatedLinkCard.classList.add("hidden");
      return;
    }

    emptyPlanState.classList.add("hidden");
    bulkSideBar.classList.remove("hidden");

    selectedItems.forEach((item, idx) => {
      const ex = getCatalogById(item.id);
      if (!ex) return;

      const card = el("div", "rx-card");

      const top = el("div", "rx-card-top");
      const titleBox = el("div");
      const nameDiv = el("div", null, ex.name);
      nameDiv.style.cssText = "font-weight: 700; font-size: 14.5px;";
      const posDiv = el("div", null, ex.position_label);
      posDiv.style.cssText = "font-size: 12px; color: var(--muted-foreground);";
      titleBox.appendChild(nameDiv);
      titleBox.appendChild(posDiv);

      const removeBtn = el("button", "btn btn-sm btn-ghost", "✕");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", `Remove ${ex.name}`);
      removeBtn.addEventListener("click", () => {
        selectedItems.splice(idx, 1);
        renderCatalog();
        renderSelectedPlan();
      });

      top.appendChild(titleBox);
      top.appendChild(removeBtn);
      card.appendChild(top);

      // Inline Steppers (update in-place without rebuilding DOM!)
      const controls = el("div", "rx-controls");
      controls.appendChild(
        makeStepper("Sets", () => String(item.sets), (d) => {
          item.sets = Codec.clampInt(item.sets + d, 1, 20, 3);
        })
      );
      controls.appendChild(
        makeStepper("Reps", () => String(item.reps), (d) => {
          item.reps = Codec.clampInt(item.reps + d, 1, 50, 10);
        })
      );
      controls.appendChild(
        makeStepper("Hold (s)", () => `${item.hold}s`, (d) => {
          item.hold = stepHoldPreset(item.hold, d);
        })
      );
      card.appendChild(controls);

      // Side pills (in-place toggle)
      const sideRow = el("div", "side-row");
      const sideChips = [];
      sideChoicesFor(ex).forEach((s) => {
        const chip = el("button", `side-chip${item.side === s ? " active" : ""}`, s);
        chip.type = "button";
        chip.addEventListener("click", () => {
          item.side = s;
          sideChips.forEach((c) => c.classList.toggle("active", c.textContent === s));
          updateHeaderAndLinkOnly();
        });
        sideChips.push(chip);
        sideRow.appendChild(chip);
      });
      card.appendChild(sideRow);

      // Optional 1-line note
      const noteInput = el("input", "input");
      noteInput.type = "text";
      noteInput.maxLength = 120;
      noteInput.style.cssText = "min-height: 36px; font-size: 13px; padding: 6px 10px;";
      noteInput.placeholder = "Optional note (e.g., Move slowly, stop if sharp pain)";
      noteInput.value = item.note || "";
      noteInput.addEventListener("input", () => {
        item.note = noteInput.value;
        updateGeneratedLinkPreview();
      });
      card.appendChild(noteInput);

      selectedList.appendChild(card);
    });
  }

  function applyBulkSide(dir) {
    selectedItems.forEach((item) => {
      const ex = getCatalogById(item.id);
      if (!ex) return;
      const isShoulder = ex.body_region === "shoulder";
      if (dir === "left") item.side = isShoulder ? "Left shoulder" : "Left leg";
      else if (dir === "right") item.side = isShoulder ? "Right shoulder" : "Right leg";
      else item.side = isShoulder ? "Both sides" : "Both legs";
    });
    renderSelectedPlan();
    showToast(`Updated all exercises to ${dir.charAt(0).toUpperCase() + dir.slice(1)}`);
  }

  function buildCurrentPlanObject() {
    return {
      patientName: patientNameInput.value.trim() || "Patient",
      doctorName: doctorNameInput.value.trim(),
      doctorPhone: doctorPhoneInput.value.trim(),
      items: selectedItems.map((i) => ({ ...i }))
    };
  }

  function updateGeneratedLinkPreview() {
    if (!selectedItems.length) {
      generatedLinkCard.classList.add("hidden");
      return null;
    }
    const plan = buildCurrentPlanObject();
    const url = Codec.buildShareUrl(plan, CATALOG);
    generatedLinkText.textContent = url;
    generatedLinkCard.classList.remove("hidden");
    return { plan, url };
  }

  function validateBeforeShare() {
    if (!patientNameInput.value.trim()) {
      patientNameInput.focus();
      showToast("Enter patient name first");
      return null;
    }
    if (!selectedItems.length) {
      showToast("Select at least 1 exercise first");
      return null;
    }
    saveDoctorPrefs();
    const built = updateGeneratedLinkPreview();
    saveRecentPlan(built.plan);
    return built;
  }

  // ==================== PATIENT VIEW (ULTRA-CLEAN, ZERO INNERHTML) ====================
  function renderPatientPage(plan) {
    document.title = `${plan.patientName} — Go Physio Exercises`;

    patientDoctorLine.textContent = plan.doctorName
      ? `Prescribed by ${plan.doctorName}`
      : "Go Physio · Your Home Exercises";
    patientNameHeading.textContent = plan.patientName;

    const totalCount = plan.items.length;
    patientSummaryMeta.textContent = `${totalCount} exercise${totalCount === 1 ? "" : "s"} · Tap Play Video on any exercise to watch the form`;

    const waDigits = toWhatsAppDigits(plan.doctorPhone);
    const validTel = Codec.normalizePhone(plan.doctorPhone);
    if (validTel && waDigits) {
      const label = plan.doctorName ? `Call ${plan.doctorName}` : `Call ${validTel}`;
      callDoctorBtn.textContent = `📞 ${label}`;
      callDoctorBtn.href = `tel:${validTel}`;
      waDoctorBtn.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hi${plan.doctorName ? " " + plan.doctorName : ""}, I have a question about my physiotherapy exercises.`
      )}`;
      patientDoctorActions.classList.remove("hidden");
    } else {
      patientDoctorActions.classList.add("hidden");
    }

    const ordered = plan.items
      .map((item, origIdx) => ({ ...item, _origIdx: origIdx }))
      .sort((a, b) => (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99));

    patientExerciseCards.textContent = "";
    let lastPos = null;

    ordered.forEach((item, displayIdx) => {
      if (item.position_label && item.position_label !== lastPos) {
        lastPos = item.position_label;
        patientExerciseCards.appendChild(el("div", "pos-group-label", item.position_label));
      }

      const card = el("article", "patient-card");

      const head = el("div", "patient-card-head");
      head.appendChild(el("h2", "patient-card-title", item.name));
      head.appendChild(el("span", "side-badge", item.side));
      card.appendChild(head);

      const dosageRow = el("div", "dosage-row");
      if (item.sets && item.reps) {
        dosageRow.appendChild(el("span", "dosage-chip", `${item.sets} sets × ${item.reps} reps`));
      } else if (item.reps) {
        dosageRow.appendChild(el("span", "dosage-chip", `${item.reps} reps`));
      }
      if (item.hold && item.hold > 0) {
        dosageRow.appendChild(el("span", "dosage-chip", `${item.hold} sec hold`));
      }
      card.appendChild(dosageRow);

      const equipText = formatEquipment(item.equipment);
      if (equipText) {
        card.appendChild(el("div", "equip-tag", equipText));
      }

      if (item.note) {
        card.appendChild(el("div", "doctor-note-box", `Note: ${item.note}`));
      }

      const playBtn = el("button", "play-video-btn", "▶ Play Video");
      playBtn.type = "button";
      playBtn.addEventListener("click", () => openVideoModal(ordered, displayIdx));
      card.appendChild(playBtn);

      patientExerciseCards.appendChild(card);
    });
  }

  // ==================== VERTICAL VIDEO MODAL & WAKE LOCK ====================
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator && document.visibilityState === "visible") {
        wakeLockSentinel = await navigator.wakeLock.request("screen");
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    try {
      if (wakeLockSentinel) {
        wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_) {}
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && modalOpen) {
      requestWakeLock();
    }
  });

  function openVideoModal(items, startIdx) {
    modalItems = items;
    modalIndex = startIdx || 0;
    modalPlaying = true;
    modalSpeed = 1.0;
    modalGuides = true;
    modalOpen = true;

    modalPlayBtn.textContent = "Pause";
    modalSpeedBtn.textContent = "Slow (0.5×)";
    modalGuideBtn.textContent = "Guides: On";
    modalNavRow.classList.toggle("hidden", modalItems.length <= 1);

    videoModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    // Push a history entry so Android Back button closes modal instead of exiting WhatsApp WebView
    try {
      history.pushState({ goPhysioModal: true }, "");
      pushedModalHistory = true;
    } catch (_) {
      pushedModalHistory = false;
    }

    requestWakeLock();
    mountModalExercise();
  }

  function closeVideoModal(fromPopState) {
    if (!modalOpen) return;
    modalOpen = false;
    if (modalPlayer) {
      modalPlayer.destroy();
      modalPlayer = null;
    }
    videoModal.classList.add("hidden");
    document.body.style.overflow = "";
    releaseWakeLock();

    if (!fromPopState && pushedModalHistory) {
      pushedModalHistory = false;
      try { history.back(); } catch (_) {}
    } else {
      pushedModalHistory = false;
    }
  }

  function mountModalExercise() {
    const item = modalItems[modalIndex];
    if (!item) return;

    // Reset scroll to top on every exercise change so animation is always immediately visible
    if (videoScrollBody) videoScrollBody.scrollTop = 0;

    const isLast = modalIndex === modalItems.length - 1;
    modalStepMeta.textContent = modalItems.length > 1
      ? `Exercise ${modalIndex + 1} of ${modalItems.length}`
      : "Animation Preview";
    modalExTitle.textContent = item.name;
    modalBigDosage.textContent = formatDosage(item);
    modalSideBadge.textContent = item.side || "Both sides";

    modalPrevBtn.disabled = modalIndex === 0;
    modalPrevBtn.style.opacity = modalIndex === 0 ? "0.45" : "1";
    modalNextBtn.textContent = isLast ? "Done · Close ✓" : "Next Exercise →";

    if (item.note) {
      modalDoctorNote.textContent = `Note: ${item.note}`;
      modalDoctorNote.classList.remove("hidden");
    } else {
      modalDoctorNote.classList.add("hidden");
    }

    modalCueDoList.textContent = "";
    (item.instructions || []).forEach((step) => {
      modalCueDoList.appendChild(el("li", null, step));
    });

    modalCueAvoidList.textContent = "";
    const mistakes = (item.common_mistakes && item.common_mistakes.length)
      ? item.common_mistakes
      : ["Move smoothly without rushing."];
    mistakes.forEach((m) => {
      modalCueAvoidList.appendChild(el("li", null, m));
    });

    modalStopIf.textContent = item.stop_if ? `Stop if: ${item.stop_if}` : "";

    if (modalPlayer) modalPlayer.destroy();
    modalPlayer = Engine.mount(modalSvgStage, item.id, {
      playing: modalPlaying,
      speed: modalSpeed,
      guides: modalGuides,
      holdSeconds: item.hold > 0 ? item.hold : null,
      onState: (st) => {
        modalPhaseLabel.textContent = st.label || "";
        modalPhaseBadge.textContent = st.badge || "";
        const dotColors = {
          primary: "var(--primary)",
          success: "var(--success)",
          warning: "var(--warning)",
          muted: "var(--muted-foreground)"
        };
        modalPhaseDot.style.backgroundColor = dotColors[st.dotType] || "var(--primary)";
        modalCycleBar.style.width = `${Math.max(0, Math.min(100, st.cyclePct || 0)).toFixed(1)}%`;
      }
    });
  }

  // ==================== ROUTING ====================
  function renderRoute() {
    if (modalOpen) closeVideoModal(true);
    const route = Codec.parseRouteFromHash(CATALOG);

    doctorView.classList.add("hidden");
    patientView.classList.add("hidden");
    invalidView.classList.add("hidden");

    if (route.view === "patient" && route.plan) {
      patientView.classList.remove("hidden");
      renderPatientPage(route.plan);
      window.scrollTo(0, 0);
    } else if (route.view === "invalid") {
      invalidView.classList.remove("hidden");
    } else {
      document.title = "Go Physio — Quick Exercise Builder";
      doctorView.classList.remove("hidden");
      renderTemplates();
      renderCatalog();
      renderSelectedPlan();
      renderRecentPatients();
    }
  }

  // ==================== EVENT LISTENERS ====================
  function setCategory(cat) {
    currentCategory = cat;
    catAll.classList.toggle("active", cat === "all");
    catShoulder.classList.toggle("active", cat === "shoulder");
    catKnee.classList.toggle("active", cat === "knee");
    renderCatalog();
  }

  catAll.addEventListener("click", () => setCategory("all"));
  catShoulder.addEventListener("click", () => setCategory("shoulder"));
  catKnee.addEventListener("click", () => setCategory("knee"));

  templateSearchInput.addEventListener("input", (e) => {
    templateQuery = e.target.value;
    renderTemplates();
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCatalog();
  });

  patientNameInput.addEventListener("input", () => updateHeaderAndLinkOnly());
  doctorNameInput.addEventListener("input", () => {
    saveDoctorPrefs();
    updateGeneratedLinkPreview();
  });
  doctorPhoneInput.addEventListener("input", () => {
    saveDoctorPrefs();
    updateGeneratedLinkPreview();
  });

  bulkLeftBtn.addEventListener("click", () => applyBulkSide("left"));
  bulkRightBtn.addEventListener("click", () => applyBulkSide("right"));
  bulkBothBtn.addEventListener("click", () => applyBulkSide("both"));

  clearRecentBtn.addEventListener("click", () => {
    try { localStorage.removeItem(LS_RECENT_PLANS); } catch (_) {}
    renderRecentPatients();
    showToast("Cleared recent patient history");
  });

  clearPlanBtn.addEventListener("click", () => {
    if (!selectedItems.length) return;
    selectedItems = [];
    renderCatalog();
    renderSelectedPlan();
    showToast("Cleared selected exercises");
  });

  jumpSelectedBtn.addEventListener("click", () => {
    if (selectedPlanSection) {
      selectedPlanSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  previewPatientBtn.addEventListener("click", () => {
    const built = validateBeforeShare();
    if (!built) return;
    window.open(built.url, "_blank", "noopener,noreferrer");
  });

  copyLinkBtn.addEventListener("click", async () => {
    const built = validateBeforeShare();
    if (!built) return;
    try {
      await navigator.clipboard.writeText(built.url);
      showToast("Short patient link copied!");
    } catch (_) {
      showToast("Link ready below — tap and copy");
    }
  });

  whatsappShareBtn.addEventListener("click", () => {
    const built = validateBeforeShare();
    if (!built) return;
    const { plan, url } = built;
    const docLine = plan.doctorName ? ` from ${plan.doctorName}` : "";
    const msg =
      `Hi ${plan.patientName},\n\n` +
      `Here are your ${plan.items.length} home physiotherapy exercises${docLine}:\n` +
      `${url}\n\n` +
      `No app download or login needed—just tap the link to watch each exercise.\n` +
      `Tip: Star ⭐ this message so it's easy to find tomorrow!`;

    const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  goToBuilderBtn.addEventListener("click", () => {
    window.location.hash = "#/doctor";
  });

  // Modal Controls
  function toggleModalPlay() {
    modalPlaying = !modalPlaying;
    modalPlayBtn.textContent = modalPlaying ? "Pause" : "Play";
    if (modalPlayer) modalPlayer.setPlaying(modalPlaying);
  }

  closeModalBtn.addEventListener("click", () => closeVideoModal(false));
  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideoModal(false);
  });

  modalStageTapArea.addEventListener("click", toggleModalPlay);
  modalPlayBtn.addEventListener("click", toggleModalPlay);

  modalSpeedBtn.addEventListener("click", () => {
    modalSpeed = modalSpeed === 1.0 ? 0.5 : 1.0;
    modalSpeedBtn.textContent = modalSpeed === 1.0 ? "Slow (0.5×)" : "Normal (1×)";
    if (modalPlayer) modalPlayer.setSpeed(modalSpeed);
  });

  modalGuideBtn.addEventListener("click", () => {
    modalGuides = !modalGuides;
    modalGuideBtn.textContent = modalGuides ? "Guides: On" : "Guides: Off";
    if (modalPlayer) modalPlayer.setGuides(modalGuides);
  });

  modalPrevBtn.addEventListener("click", () => {
    if (modalIndex > 0) {
      modalIndex--;
      mountModalExercise();
    }
  });

  modalNextBtn.addEventListener("click", () => {
    if (modalIndex < modalItems.length - 1) {
      modalIndex++;
      mountModalExercise();
    } else {
      closeVideoModal(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!modalOpen) return;
    if (e.key === "Escape") closeVideoModal(false);
    if (e.key === "ArrowRight" && modalItems.length > 1) modalNextBtn.click();
    if (e.key === "ArrowLeft" && modalItems.length > 1) modalPrevBtn.click();
  });

  window.addEventListener("popstate", () => {
    if (modalOpen) closeVideoModal(true);
  });
  window.addEventListener("hashchange", renderRoute);

  // ==================== INIT ====================
  loadDoctorPrefs();
  renderRoute();
})();
