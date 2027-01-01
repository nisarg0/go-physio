/**
 * Go Physio — Ultra-Compact Stateless Plan URL Codec
 * Encodes a patient's prescribed routine into a short, GitHub-Pages-safe hash URL:
 *   https://nisarg0.github.io/go-physio/#/prashant-gokte?d=<base64url>
 * Zero backend, zero database, zero login required.
 */

window.GoPhysioCodec = (function () {
  const SIDE_TO_CODE = {
    "Left leg": "ll",
    "Right leg": "rl",
    "Left shoulder": "ls",
    "Right shoulder": "rs",
    "Left side": "l",
    "Right side": "r",
    "Both sides": "b",
    "Both legs": "bl",
    "Affected leg": "al",
    "Affected arm": "aa",
    "Affected shoulder": "as"
  };

  const CODE_TO_SIDE = Object.fromEntries(
    Object.entries(SIDE_TO_CODE).map(([k, v]) => [v, k])
  );

  function slugifyName(name) {
    const clean = (name || "patient")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return clean || "patient";
  }

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64) {
    let s = b64.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /**
   * plan = {
   *   patientName: string,
   *   doctorName: string,
   *   items: [{ id, sets, reps, hold, side, note, custom? }]
   * }
   */
  function encodePlan(plan, catalog) {
    const indexById = new Map(catalog.map((e, i) => [e.id, i]));
    const compact = {
      p: (plan.patientName || "").trim(),
      d: (plan.doctorName || "").trim(),
      i: (plan.items || []).map((item) => {
        const idx = indexById.has(item.id) ? indexById.get(item.id) : -1;
        const sideCode = SIDE_TO_CODE[item.side] || item.side || "b";
        if (idx >= 0) {
          // Compact tuple: [catalogIndex, sets, reps, holdSec, sideCode, note?]
          const arr = [idx, Number(item.sets) || 3, Number(item.reps) || 10, Number(item.hold) || 0, sideCode];
          if (item.note && item.note.trim()) arr.push(item.note.trim());
          return arr;
        }
        // Custom therapist exercise (text + optional cues)
        return {
          c: 1,
          n: item.name || "Custom Exercise",
          s: Number(item.sets) || 3,
          r: Number(item.reps) || 10,
          h: Number(item.hold) || 0,
          sd: sideCode,
          nt: (item.note || "").trim(),
          do: (item.cueDo || "").trim(),
          av: (item.cueAvoid || "").trim()
        };
      })
    };
    return toBase64Url(JSON.stringify(compact));
  }

  function decodePlan(encoded, catalog) {
    const raw = JSON.parse(fromBase64Url(encoded));
    const items = (raw.i || []).map((entry) => {
      if (Array.isArray(entry)) {
        const [idx, sets, reps, hold, sideCode, note] = entry;
        const ex = catalog[idx];
        if (!ex) return null;
        return {
          id: ex.id,
          name: ex.name,
          body_region: ex.body_region,
          body_region_label: ex.body_region_label,
          position: ex.position,
          position_label: ex.position_label,
          equipment: ex.equipment || ["none"],
          sets: sets || 3,
          reps: reps || 10,
          hold: hold || 0,
          side: CODE_TO_SIDE[sideCode] || sideCode || "Both sides",
          note: note || "",
          instructions: ex.instructions || [],
          common_mistakes: ex.common_mistakes || [],
          stop_if: ex.stop_if || "",
          isCustom: false
        };
      }
      return {
        id: "custom_" + Math.random().toString(36).slice(2, 8),
        name: entry.n || "Custom Exercise",
        body_region: "custom",
        body_region_label: "Custom",
        position: "custom",
        position_label: "Therapist Custom",
        equipment: ["none"],
        sets: entry.s || 3,
        reps: entry.r || 10,
        hold: entry.h || 0,
        side: CODE_TO_SIDE[entry.sd] || entry.sd || "Both sides",
        note: entry.nt || "",
        instructions: entry.do ? [entry.do] : [],
        common_mistakes: entry.av ? [entry.av] : [],
        stop_if: "Stop immediately if you feel sharp pain.",
        isCustom: true
      };
    }).filter(Boolean);

    return {
      patientName: raw.p || "Patient",
      doctorName: raw.d || "",
      items
    };
  }

  function buildShareUrl(plan, catalog) {
    const slug = slugifyName(plan.patientName);
    const data = encodePlan(plan, catalog);
    const base = window.location.origin === "null"
      ? window.location.href.split("#")[0]
      : `${window.location.origin}${window.location.pathname}`;
    return `${base}#/${slug}?d=${data}`;
  }

  function parseRouteFromHash(catalog) {
    const hash = window.location.hash || "";
    if (!hash || hash === "#" || hash === "#/" || hash.startsWith("#/doctor")) {
      return { view: "doctor", plan: null, slug: "" };
    }
    const cleaned = hash.replace(/^#\/?/, "");
    const qIdx = cleaned.indexOf("?");
    const slug = qIdx >= 0 ? cleaned.slice(0, qIdx) : cleaned;
    const queryStr = qIdx >= 0 ? cleaned.slice(qIdx + 1) : "";
    const params = new URLSearchParams(queryStr);
    const d = params.get("d");
    if (!d) {
      return { view: "doctor", plan: null, slug };
    }
    try {
      const plan = decodePlan(d, catalog);
      return { view: "patient", plan, slug };
    } catch (err) {
      console.error("Invalid plan link:", err);
      return { view: "invalid", plan: null, slug };
    }
  }

  return {
    slugifyName,
    encodePlan,
    decodePlan,
    buildShareUrl,
    parseRouteFromHash
  };
})();
