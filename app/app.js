/**
 * Go Physio — Main Application Controller
 * Handles Doctor Quick-Builder, Stateless WhatsApp Link Generation,
 * Minimal View-Only Patient Routine, and Vertical Video Focus Modal.
 */

(function () {
  const CATALOG = window.GO_PHYSIO_EXERCISES || [];
  const TEMPLATES = window.GO_PHYSIO_TEMPLATES || [];
  const Codec = window.GoPhysioCodec;
  const Engine = window.GoPhysioEngine;

  const LS_DOCTOR_NAME = "gophysio_doctor_name_v1";
  const LS_DOCTOR_PHONE = "gophysio_doctor_phone_v1";
  const LS_RECENT_PLANS = "gophysio_recent_plans_v1";

  const POSITION_ORDER = {
    lying_on_back: 1,
    lying_on_side: 2,
    lying_on_stomach: 3,
    sitting: 4,
    standing: 5
  };

  // ==================== STATE ====================
  let currentCategory = "all";
  let searchQuery = "";
  let selectedItems = []; // [{ id, sets, reps, hold, side, note }]
  let activePatientPlan = null;

  // Video Modal State
  let modalItems = [];
  let modalIndex = 0;
  let modalPlayer = null;
  let modalPlaying = true;
  let modalSpeed = 1.0;
  let modalGuides = true;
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

  const templatePills = document.getElementById("templatePills");
  const catAll = document.getElementById("catAll");
  const catShoulder = document.getElementById("catShoulder");
  const catKnee = document.getElementById("catKnee");
  const searchInput = document.getElementById("searchInput");
  const catalogList = document.getElementById("catalogList");

  const selectedCountHeader = document.getElementById("selectedCountHeader");
  const emptyPlanState = document.getElementById("emptyPlanState");
  const selectedList = document.getElementById("selectedList");
  const clearPlanBtn = document.getElementById("clearPlanBtn");
  const generatedLinkCard = document.getElementById("generatedLinkCard");
  const generatedLinkText = document.getElementById("generatedLinkText");

  const stickyCount = document.getElementById("stickyCount");
  const stickyPatientPreview = document.getElementById("stickyPatientPreview");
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
  const modalCueDo = document.getElementById("modalCueDo");
  const modalCueAvoid = document.getElementById("modalCueAvoid");
  const modalStopIf = document.getElementById("modalStopIf");

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2400);
  }

  function getCatalogById(id) {
    return CATALOG.find((e) => e.id === id);
  }

  function sideChoicesFor(ex) {
    if (ex.body_region === "shoulder") {
      return ["Right shoulder", "Left shoulder", "Both sides"];
    }
    return ["Right leg", "Left leg", "Both legs"];
  }

  function defaultSideFor(ex) {
    if (ex.side_type === "bilateral") {
      return ex.body_region === "knee" ? "Both legs" : "Both sides";
    }
    return ex.body_region === "shoulder" ? "Right shoulder" : "Right leg";
  }

  function formatDosage(item) {
    const parts = [];
    if (item.sets && item.reps) {
      parts.push(`${item.sets} sets × ${item.reps} reps`);
    } else if (item.reps) {
      parts.push(`${item.reps} reps`);
    }
    if (item.hold && item.hold > 0) {
      parts.push(`${item.hold} sec hold`);
    }
    return parts.join(" · ");
  }

  // ==================== DOCTOR BUILDER ====================
  function loadDoctorPrefs() {
    try {
      const savedDoc = localStorage.getItem(LS_DOCTOR_NAME);
      if (savedDoc) doctorNameInput.value = savedDoc;
      const savedPhone = localStorage.getItem(LS_DOCTOR_PHONE);
      if (savedPhone) doctorPhoneInput.value = savedPhone;
    } catch (_) {}
  }

  function saveDoctorPrefs() {
    try {
      localStorage.setItem(LS_DOCTOR_NAME, doctorNameInput.value.trim());
      localStorage.setItem(LS_DOCTOR_PHONE, doctorPhoneInput.value.trim());
    } catch (_) {}
  }

  function getRecentPlans() {
    try {
      return JSON.parse(localStorage.getItem(LS_RECENT_PLANS) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveRecentPlan(plan, url) {
    try {
      const list = getRecentPlans().filter(
        (p) => p.patientName.toLowerCase() !== plan.patientName.toLowerCase()
      );
      list.unshift({
        patientName: plan.patientName,
        count: plan.items.length,
        url,
        items: plan.items,
        savedAt: Date.now()
      });
      localStorage.setItem(LS_RECENT_PLANS, JSON.stringify(list.slice(0, 8)));
      renderRecentPatients();
    } catch (_) {}
  }

  function renderRecentPatients() {
    const list = getRecentPlans();
    if (!list.length) {
      recentPatientsWrap.classList.add("hidden");
      return;
    }
    recentPatientsWrap.classList.remove("hidden");
    recentPatientsList.innerHTML = "";
    list.forEach((entry) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill";
      btn.textContent = `${entry.patientName} (${entry.count})`;
      btn.addEventListener("click", () => {
        patientNameInput.value = entry.patientName;
        selectedItems = (entry.items || []).map((it) => ({ ...it }));
        renderCatalog();
        renderSelectedPlan();
        showToast(`Loaded ${entry.patientName}'s plan`);
      });
      recentPatientsList.appendChild(btn);
    });
  }

  function renderTemplates() {
    templatePills.innerHTML = "";
    TEMPLATES.forEach((tpl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill pill-template";
      btn.textContent = `+ ${tpl.name}`;
      btn.addEventListener("click", () => {
        const existingIds = new Set(selectedItems.map((i) => i.id));
        tpl.exercises.forEach((ref) => {
          if (existingIds.has(ref.exercise_id)) return;
          const ex = getCatalogById(ref.exercise_id);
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
        });
        renderCatalog();
        renderSelectedPlan();
        showToast(`Added ${tpl.name}`);
      });
      templatePills.appendChild(btn);
    });
  }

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

    catalogList.innerHTML = "";
    if (!filtered.length) {
      catalogList.innerHTML = `<div style="padding: 16px; text-align:center; color: var(--muted-foreground); font-size: 14px;">No matching exercises found.</div>`;
      return;
    }

    filtered.forEach((ex) => {
      const isSelected = selectedSet.has(ex.id);
      const rx = ex.default_prescription || {};
      const row = document.createElement("div");
      row.className = `ex-pick-row${isSelected ? " selected" : ""}`;
      row.innerHTML = `
        <div class="check-circle">${isSelected ? "✓" : ""}</div>
        <div class="ex-pick-info">
          <div class="ex-pick-name">${ex.name}</div>
          <div class="ex-pick-meta">${ex.body_region_label} · ${ex.position_label} · ${rx.sets || 3}×${rx.reps || 10}${rx.hold_seconds ? ` · ${rx.hold_seconds}s hold` : ""}</div>
        </div>
        <button type="button" class="btn btn-sm preview-one-btn">▶</button>
      `;

      row.addEventListener("click", (e) => {
        if (e.target.closest(".preview-one-btn")) {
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
          return;
        }
        toggleExerciseSelection(ex.id);
      });

      catalogList.appendChild(row);
    });
  }

  function renderSelectedPlan() {
    selectedCountHeader.textContent = String(selectedItems.length);
    stickyCount.textContent = `${selectedItems.length} exercise${selectedItems.length === 1 ? "" : "s"}`;

    const pName = patientNameInput.value.trim();
    stickyPatientPreview.textContent = pName ? ` · for ${pName}` : "";

    if (!selectedItems.length) {
      emptyPlanState.classList.remove("hidden");
      selectedList.innerHTML = "";
      generatedLinkCard.classList.add("hidden");
      return;
    }

    emptyPlanState.classList.add("hidden");
    selectedList.innerHTML = "";

    selectedItems.forEach((item, idx) => {
      const ex = getCatalogById(item.id);
      if (!ex) return;
      const card = document.createElement("div");
      card.className = "rx-card";

      const sidesHtml = sideChoicesFor(ex)
        .map(
          (s) =>
            `<button type="button" class="side-chip${item.side === s ? " active" : ""}" data-side="${s}">${s}</button>`
        )
        .join("");

      card.innerHTML = `
        <div class="rx-card-top">
          <div>
            <div style="font-weight: 700; font-size: 14.5px;">${ex.name}</div>
            <div style="font-size: 12px; color: var(--muted-foreground);">${ex.position_label}</div>
          </div>
          <button type="button" class="btn btn-sm btn-ghost remove-rx-btn" aria-label="Remove">✕</button>
        </div>

        <div class="rx-controls">
          <div class="stepper-box">
            <span class="stepper-label">Sets</span>
            <div class="stepper-row">
              <button type="button" class="step-btn" data-field="sets" data-delta="-1">−</button>
              <span class="step-val">${item.sets}</span>
              <button type="button" class="step-btn" data-field="sets" data-delta="1">+</button>
            </div>
          </div>
          <div class="stepper-box">
            <span class="stepper-label">Reps</span>
            <div class="stepper-row">
              <button type="button" class="step-btn" data-field="reps" data-delta="-1">−</button>
              <span class="step-val">${item.reps}</span>
              <button type="button" class="step-btn" data-field="reps" data-delta="1">+</button>
            </div>
          </div>
          <div class="stepper-box">
            <span class="stepper-label">Hold (s)</span>
            <div class="stepper-row">
              <button type="button" class="step-btn" data-field="hold" data-delta="-5">−</button>
              <span class="step-val">${item.hold}s</span>
              <button type="button" class="step-btn" data-field="hold" data-delta="5">+</button>
            </div>
          </div>
        </div>

        <div class="side-row">${sidesHtml}</div>
        <input type="text" class="input rx-note-input" style="min-height: 36px; font-size: 13px; padding: 6px 10px;" placeholder="Optional note (e.g., Move slowly, stop if sharp pain)" value="${escapeAttr(item.note || "")}" />
      `;

      card.querySelector(".remove-rx-btn").addEventListener("click", () => {
        selectedItems.splice(idx, 1);
        renderCatalog();
        renderSelectedPlan();
      });

      card.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const field = btn.getAttribute("data-field");
          const delta = Number(btn.getAttribute("data-delta"));
          const minVal = field === "hold" ? 0 : 1;
          const maxVal = field === "hold" ? 60 : 50;
          item[field] = Math.max(minVal, Math.min(maxVal, (Number(item[field]) || 0) + delta));
          renderSelectedPlan();
        });
      });

      card.querySelectorAll(".side-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          item.side = chip.getAttribute("data-side");
          renderSelectedPlan();
        });
      });

      card.querySelector(".rx-note-input").addEventListener("input", (e) => {
        item.note = e.target.value;
        updateGeneratedLinkPreview();
      });

      selectedList.appendChild(card);
    });

    updateGeneratedLinkPreview();
  }

  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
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
    saveRecentPlan(built.plan, built.url);
    return built;
  }

  // ==================== PATIENT VIEW (ULTRA-MINIMAL, VIEW-ONLY) ====================
  function renderPatientPage(plan) {
    activePatientPlan = plan;
    document.title = `${plan.patientName} — Go Physio Exercises`;

    patientDoctorLine.textContent = plan.doctorName
      ? `Prescribed by ${plan.doctorName}`
      : "Go Physio · Your Home Exercises";
    patientNameHeading.textContent = plan.patientName;

    const totalCount = plan.items.length;
    patientSummaryMeta.textContent = `${totalCount} exercise${totalCount === 1 ? "" : "s"} · Tap Play Video on any exercise to watch the form`;

    if (plan.doctorPhone) {
      const cleanTel = plan.doctorPhone.replace(/[^\d+]/g, "");
      const waDigits = plan.doctorPhone.replace(/\D/g, "");
      const label = plan.doctorName ? `Call ${plan.doctorName}` : "Call Doctor";
      callDoctorBtn.textContent = `📞 ${label}`;
      callDoctorBtn.href = `tel:${cleanTel}`;
      waDoctorBtn.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi${plan.doctorName ? " " + plan.doctorName : ""}, I have a question about my exercises (${plan.patientName}).`)}`;
      patientDoctorActions.classList.remove("hidden");
    } else {
      patientDoctorActions.classList.add("hidden");
    }

    // Auto-group cleanly by starting position so patients aren't getting up & down repeatedly
    const ordered = plan.items
      .map((item, origIdx) => ({ ...item, _origIdx: origIdx }))
      .sort((a, b) => (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99));

    patientExerciseCards.innerHTML = "";
    let lastPos = null;

    ordered.forEach((item, displayIdx) => {
      if (item.position_label && item.position_label !== lastPos) {
        lastPos = item.position_label;
        const posHeader = document.createElement("div");
        posHeader.className = "pos-group-label";
        posHeader.textContent = item.position_label;
        patientExerciseCards.appendChild(posHeader);
      }

      const card = document.createElement("article");
      card.className = "patient-card";

      const dosageChips = [];
      if (item.sets && item.reps) {
        dosageChips.push(`<span class="dosage-chip">${item.sets} sets × ${item.reps} reps</span>`);
      } else if (item.reps) {
        dosageChips.push(`<span class="dosage-chip">${item.reps} reps</span>`);
      }
      if (item.hold && item.hold > 0) {
        dosageChips.push(`<span class="dosage-chip">${item.hold} sec hold</span>`);
      }

      card.innerHTML = `
        <div class="patient-card-head">
          <h2 class="patient-card-title">${item.name}</h2>
          <span class="side-badge">${item.side}</span>
        </div>
        <div class="dosage-row">${dosageChips.join("")}</div>
        ${item.note ? `<div class="doctor-note-box">Note: ${escapeAttr(item.note)}</div>` : ""}
        <button type="button" class="play-video-btn">▶ Play Video</button>
      `;

      card.querySelector(".play-video-btn").addEventListener("click", () => {
        openVideoModal(ordered, displayIdx);
      });

      patientExerciseCards.appendChild(card);
    });
  }

  // ==================== VERTICAL VIDEO MODAL & WAKE LOCK ====================
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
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

  function openVideoModal(items, startIdx) {
    modalItems = items;
    modalIndex = startIdx || 0;
    modalPlaying = true;
    modalSpeed = 1.0;
    modalGuides = true;

    modalPlayBtn.textContent = "Pause";
    modalSpeedBtn.textContent = "1× Speed";
    modalGuideBtn.textContent = "Guides: On";
    modalNavRow.classList.toggle("hidden", modalItems.length <= 1);

    videoModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    requestWakeLock();
    mountModalExercise();
  }

  function closeVideoModal() {
    if (modalPlayer) {
      modalPlayer.destroy();
      modalPlayer = null;
    }
    videoModal.classList.add("hidden");
    document.body.style.overflow = "";
    releaseWakeLock();
  }

  function mountModalExercise() {
    const item = modalItems[modalIndex];
    if (!item) return;

    modalStepMeta.textContent = modalItems.length > 1
      ? `Exercise ${modalIndex + 1} of ${modalItems.length}`
      : "Animation Preview";
    modalExTitle.textContent = item.name;
    modalBigDosage.textContent = formatDosage(item);
    modalSideBadge.textContent = item.side || "Both sides";

    if (item.note) {
      modalDoctorNote.textContent = `Note: ${item.note}`;
      modalDoctorNote.classList.remove("hidden");
    } else {
      modalDoctorNote.classList.add("hidden");
    }

    modalCueDo.textContent = (item.instructions || []).join(" ");
    modalCueAvoid.textContent = (item.common_mistakes || [])[0] || "Move smoothly without rushing.";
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
    closeVideoModal();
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

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderCatalog();
  });

  patientNameInput.addEventListener("input", () => renderSelectedPlan());
  doctorNameInput.addEventListener("input", () => {
    saveDoctorPrefs();
    updateGeneratedLinkPreview();
  });
  doctorPhoneInput.addEventListener("input", () => {
    saveDoctorPrefs();
    updateGeneratedLinkPreview();
  });

  clearPlanBtn.addEventListener("click", () => {
    selectedItems = [];
    renderCatalog();
    renderSelectedPlan();
  });

  previewPatientBtn.addEventListener("click", () => {
    const built = validateBeforeShare();
    if (!built) return;
    window.open(built.url, "_blank");
  });

  copyLinkBtn.addEventListener("click", async () => {
    const built = validateBeforeShare();
    if (!built) return;
    try {
      await navigator.clipboard.writeText(built.url);
      showToast("Patient link copied!");
    } catch (_) {
      showToast("Link ready below — copy to share");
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
    window.open(waUrl, "_blank");
  });

  goToBuilderBtn.addEventListener("click", () => {
    window.location.hash = "#/doctor";
  });

  // Modal Controls
  closeModalBtn.addEventListener("click", closeVideoModal);
  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  modalPlayBtn.addEventListener("click", () => {
    modalPlaying = !modalPlaying;
    modalPlayBtn.textContent = modalPlaying ? "Pause" : "Play";
    if (modalPlayer) modalPlayer.setPlaying(modalPlaying);
  });

  modalSpeedBtn.addEventListener("click", () => {
    modalSpeed = modalSpeed === 1.0 ? 0.5 : 1.0;
    modalSpeedBtn.textContent = modalSpeed === 1.0 ? "1× Speed" : "0.5× Slow";
    if (modalPlayer) modalPlayer.setSpeed(modalSpeed);
  });

  modalGuideBtn.addEventListener("click", () => {
    modalGuides = !modalGuides;
    modalGuideBtn.textContent = modalGuides ? "Guides: On" : "Guides: Off";
    if (modalPlayer) modalPlayer.setGuides(modalGuides);
  });

  modalPrevBtn.addEventListener("click", () => {
    modalIndex = (modalIndex - 1 + modalItems.length) % modalItems.length;
    mountModalExercise();
  });

  modalNextBtn.addEventListener("click", () => {
    modalIndex = (modalIndex + 1) % modalItems.length;
    mountModalExercise();
  });

  document.addEventListener("keydown", (e) => {
    if (videoModal.classList.contains("hidden")) return;
    if (e.key === "Escape") closeVideoModal();
    if (e.key === "ArrowRight" && modalItems.length > 1) modalNextBtn.click();
    if (e.key === "ArrowLeft" && modalItems.length > 1) modalPrevBtn.click();
  });

  window.addEventListener("hashchange", renderRoute);

  // ==================== INIT ====================
  loadDoctorPrefs();
  renderTemplates();
  renderRoute();
})();
