/**
 * Go Physio — Hardened Compact Plan URL Codec (v2.1)
 * Clean short WhatsApp URLs:
 *   https://nisarg0.github.io/go-physio/#/prashant-gogate?ex=0,1,2,3&by=Dr-Ananya&ph=%2B919876543210
 * Hardened against XSS, prototype pollution, unbounded URL DoS, and invalid dosage/phone values.
 */

window.GoPhysioCodec = (function () {
  const MAX_HASH_LEN = 4096;
  const MAX_ITEMS = 25;
  const MAX_NAME_LEN = 60;
  const MAX_NOTE_LEN = 120;

  const V1_TO_SIDE = Object.assign(Object.create(null), {
    ll: "Left leg",
    rl: "Right leg",
    ls: "Left shoulder",
    rs: "Right shoulder",
    l: "Left side",
    r: "Right side",
    b: "Both sides",
    bl: "Both legs",
    al: "Affected leg",
    aa: "Affected arm",
    as: "Affected shoulder"
  });

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function sanitizeText(str, maxLen) {
    return String(str || "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  function normalizePhone(raw) {
    const cleaned = String(raw || "").replace(/[^\d+]/g, "");
    const hasPlus = cleaned.startsWith("+");
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) return "";
    return hasPlus ? `+${digits}` : digits;
  }

  function slugifyName(name) {
    const clean = sanitizeText(name, MAX_NAME_LEN)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return clean || "patient";
  }

  function unslugifyName(slug) {
    let decoded = slug || "Patient";
    try { decoded = decodeURIComponent(decoded); } catch (_) {}
    const words = sanitizeText(decoded, MAX_NAME_LEN)
      .split("-")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
    return words.length ? words.join(" ") : "Patient";
  }

  function sideToShort(side) {
    const s = String(side || "").toLowerCase();
    if (s.startsWith("left")) return "l";
    if (s.startsWith("right")) return "r";
    return "b";
  }

  function shortToSide(code, ex) {
    const isShoulder = ex && ex.body_region === "shoulder";
    if (code === "l") return isShoulder ? "Left shoulder" : "Left leg";
    if (code === "r") return isShoulder ? "Right shoulder" : "Right leg";
    return isShoulder ? "Both sides" : "Both legs";
  }

  function defaultSideShort(ex) {
    return ex && ex.side_type === "bilateral" ? "b" : "r";
  }

  function fromBase64Url(b64) {
    let s = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeCompactParams(plan, catalog) {
    const indexById = new Map(catalog.map((e, i) => [e.id, i]));
    const tokens = [];
    const notes = [];

    (plan.items || []).slice(0, MAX_ITEMS).forEach((item, pos) => {
      const idx = indexById.has(item.id) ? indexById.get(item.id) : -1;
      if (idx < 0) return;

      const ex = catalog[idx];
      const def = ex.default_prescription || {};
      const defSets = def.sets || 3;
      const defReps = def.reps || 10;
      const defHold = def.hold_seconds || 0;
      const defSide = defaultSideShort(ex);

      const sets = clampInt(item.sets, 1, 20, defSets);
      const reps = clampInt(item.reps, 1, 50, defReps);
      const hold = clampInt(item.hold, 0, 120, defHold);
      const sc = sideToShort(item.side);

      let tok = String(idx);
      if (sc !== defSide) tok += sc;
      if (sets !== defSets || reps !== defReps) tok += `.${sets}x${reps}`;
      if (hold !== defHold) tok += `.${hold}h`;
      tokens.push(tok);

      const safeNote = sanitizeText(item.note, MAX_NOTE_LEN).replace(/\|/g, "/");
      if (safeNote) {
        notes.push(`${pos}:${safeNote}`);
      }
    });

    const parts = [];
    if (tokens.length) parts.push(`ex=${tokens.join(",")}`);
    const cleanDoc = sanitizeText(plan.doctorName, MAX_NAME_LEN).replace(/\s+/g, "-");
    if (cleanDoc) parts.push(`by=${encodeURIComponent(cleanDoc)}`);
    const cleanPhone = normalizePhone(plan.doctorPhone);
    if (cleanPhone) parts.push(`ph=${encodeURIComponent(cleanPhone)}`);
    if (notes.length) parts.push(`n=${encodeURIComponent(notes.join("|"))}`);
    return parts.join("&");
  }

  function decodeCompactParams(slug, params, catalog) {
    const exParam = (params.get("ex") || "").slice(0, 1024);
    const byParam = sanitizeText((params.get("by") || "").replace(/-/g, " "), MAX_NAME_LEN);
    const phParam = normalizePhone(params.get("ph") || "");
    const notesParam = (params.get("n") || "").slice(0, 1500);

    const notesByPos = new Map();
    if (notesParam) {
      notesParam.split("|").slice(0, MAX_ITEMS).forEach((entry) => {
        const sep = entry.indexOf(":");
        if (sep > 0) {
          const posKey = Number(entry.slice(0, sep));
          if (Number.isInteger(posKey) && posKey >= 0 && posKey < MAX_ITEMS) {
            notesByPos.set(posKey, sanitizeText(entry.slice(sep + 1), MAX_NOTE_LEN));
          }
        }
      });
    }

    const items = exParam
      .split(",")
      .slice(0, MAX_ITEMS)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((tok, pos) => {
        const segs = tok.split(".").slice(0, 4);
        const headMatch = segs[0].match(/^(\d{1,2})([lrb])?$/);
        if (!headMatch) return null;
        const idx = Number(headMatch[1]);
        if (!Number.isInteger(idx) || idx < 0 || idx >= catalog.length) return null;
        const ex = catalog[idx];

        const def = ex.default_prescription || {};
        let sets = def.sets || 3;
        let reps = def.reps || 10;
        let hold = def.hold_seconds || 0;
        const sideCode = headMatch[2] || defaultSideShort(ex);

        for (let k = 1; k < segs.length; k++) {
          const seg = segs[k];
          const sr = seg.match(/^(\d{1,2})x(\d{1,2})$/);
          const h = seg.match(/^(\d{1,3})h$/);
          if (sr) {
            sets = clampInt(sr[1], 1, 20, sets);
            reps = clampInt(sr[2], 1, 50, reps);
          } else if (h) {
            hold = clampInt(h[1], 0, 120, hold);
          }
        }

        return {
          id: ex.id,
          name: ex.name,
          body_region: ex.body_region,
          body_region_label: ex.body_region_label,
          position: ex.position,
          position_label: ex.position_label,
          equipment: ex.equipment || ["none"],
          sets,
          reps,
          hold,
          side: shortToSide(sideCode, ex),
          note: notesByPos.get(pos) || "",
          instructions: ex.instructions || [],
          common_mistakes: ex.common_mistakes || [],
          stop_if: ex.stop_if || "",
          isCustom: false
        };
      })
      .filter(Boolean);

    return {
      patientName: unslugifyName(slug),
      doctorName: byParam,
      doctorPhone: phParam,
      items
    };
  }

  // Hardened backwards-compatible v1 base64 decoder
  function decodePlanV1(encoded, catalog) {
    if (!encoded || encoded.length > MAX_HASH_LEN) return null;
    const raw = JSON.parse(fromBase64Url(encoded));
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.i)) return null;

    const items = raw.i
      .slice(0, MAX_ITEMS)
      .map((entry) => {
        if (!Array.isArray(entry)) return null;
        const idx = Number(entry[0]);
        if (!Number.isInteger(idx) || idx < 0 || idx >= catalog.length) return null;
        const ex = catalog[idx];
        const def = ex.default_prescription || {};
        const sideKey = typeof entry[4] === "string" ? entry[4] : "";
        const safeSide = Object.prototype.hasOwnProperty.call(V1_TO_SIDE, sideKey)
          ? V1_TO_SIDE[sideKey]
          : shortToSide(defaultSideShort(ex), ex);

        return {
          id: ex.id,
          name: ex.name,
          body_region: ex.body_region,
          body_region_label: ex.body_region_label,
          position: ex.position,
          position_label: ex.position_label,
          equipment: ex.equipment || ["none"],
          sets: clampInt(entry[1], 1, 20, def.sets || 3),
          reps: clampInt(entry[2], 1, 50, def.reps || 10),
          hold: clampInt(entry[3], 0, 120, def.hold_seconds || 0),
          side: safeSide,
          note: sanitizeText(entry[5], MAX_NOTE_LEN),
          instructions: ex.instructions || [],
          common_mistakes: ex.common_mistakes || [],
          stop_if: ex.stop_if || "",
          isCustom: false
        };
      })
      .filter(Boolean);

    if (!items.length) return null;

    return {
      patientName: sanitizeText(raw.p, MAX_NAME_LEN) || "Patient",
      doctorName: sanitizeText(raw.d, MAX_NAME_LEN),
      doctorPhone: "",
      items
    };
  }

  function buildShareUrl(plan, catalog) {
    const slug = slugifyName(plan.patientName);
    const query = encodeCompactParams(plan, catalog);
    const base = window.location.origin === "null"
      ? window.location.href.split("#")[0]
      : `${window.location.origin}${window.location.pathname}`;
    return `${base}#/${slug}?${query}`;
  }

  function parseRouteFromHash(catalog) {
    const hash = window.location.hash || "";
    if (hash.length > MAX_HASH_LEN) {
      return { view: "invalid", plan: null, slug: "" };
    }
    if (!hash || hash === "#" || hash === "#/" || hash.startsWith("#/doctor")) {
      return { view: "doctor", plan: null, slug: "" };
    }
    const cleaned = hash.replace(/^#\/?/, "");
    const qIdx = cleaned.indexOf("?");
    const slug = qIdx >= 0 ? cleaned.slice(0, qIdx) : cleaned;
    const queryStr = qIdx >= 0 ? cleaned.slice(qIdx + 1) : "";
    const params = new URLSearchParams(queryStr);

    try {
      if (params.get("ex")) {
        const plan = decodeCompactParams(slug, params, catalog);
        return plan.items.length
          ? { view: "patient", plan, slug }
          : { view: "invalid", plan: null, slug };
      }
      if (params.get("d")) {
        const plan = decodePlanV1(params.get("d"), catalog);
        return plan
          ? { view: "patient", plan, slug }
          : { view: "invalid", plan: null, slug };
      }
      return { view: "doctor", plan: null, slug };
    } catch (err) {
      console.error("Invalid plan link:", err);
      return { view: "invalid", plan: null, slug };
    }
  }

  return {
    slugifyName,
    normalizePhone,
    clampInt,
    sanitizeText,
    encodeCompactParams,
    decodeCompactParams,
    buildShareUrl,
    parseRouteFromHash
  };
})();
