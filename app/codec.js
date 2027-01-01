/**
 * Go Physio — Ultra-Clean Compact Plan URL Codec (v2)
 * Produces short, human-readable WhatsApp links with ZERO ugly base64 gibberish:
 *   https://nisarg0.github.io/go-physio/#/prashant-gogate?ex=0r,1r,2r,3r&by=Dr-Sharma
 *
 * Format per exercise token in `ex` (comma-separated):
 *   <idx>[<sideCode>][.<sets>x<reps>][.<hold>h]
 *   - Defaults are omitted so a standard exercise is just 1-2 chars (e.g. "0r" or "6")!
 *   - sideCode: l (Left), r (Right), b (Both) — omitted when matching default
 *   - Custom notes (if any) are stored cleanly in optional `n` param.
 *   - Fully backwards-compatible with v1 `?d=` base64 links.
 */

window.GoPhysioCodec = (function () {
  const SIDE_TO_V1 = {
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

  const V1_TO_SIDE = Object.fromEntries(
    Object.entries(SIDE_TO_V1).map(([k, v]) => [v, k])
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

  function unslugifyName(slug) {
    return (slug || "Patient")
      .split("-")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  function sideToShort(side) {
    const s = (side || "").toLowerCase();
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
    let s = b64.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /**
   * Build clean, short query params for a patient plan.
   */
  function encodeCompactParams(plan, catalog) {
    const indexById = new Map(catalog.map((e, i) => [e.id, i]));
    const tokens = [];
    const notes = [];

    (plan.items || []).forEach((item, pos) => {
      const idx = indexById.has(item.id) ? indexById.get(item.id) : -1;
      if (idx < 0) return;

      const ex = catalog[idx];
      const def = ex.default_prescription || {};
      const defSets = def.sets || 3;
      const defReps = def.reps || 10;
      const defHold = def.hold_seconds || 0;
      const defSide = defaultSideShort(ex);

      const sets = Number(item.sets) || defSets;
      const reps = Number(item.reps) || defReps;
      const hold = item.hold != null ? Number(item.hold) : defHold;
      const sc = sideToShort(item.side);

      let tok = String(idx);
      if (sc !== defSide) tok += sc;
      if (sets !== defSets || reps !== defReps) tok += `.${sets}x${reps}`;
      if (hold !== defHold) tok += `.${hold}h`;
      tokens.push(tok);

      if (item.note && item.note.trim()) {
        notes.push(`${pos}:${item.note.trim()}`);
      }
    });

    const parts = [];
    if (tokens.length) parts.push(`ex=${tokens.join(",")}`);
    if (plan.doctorName && plan.doctorName.trim()) {
      const cleanDoc = plan.doctorName.trim().replace(/\s+/g, "-");
      parts.push(`by=${encodeURIComponent(cleanDoc)}`);
    }
    if (plan.doctorPhone && plan.doctorPhone.trim()) {
      const digits = plan.doctorPhone.replace(/[^\d+]/g, "");
      if (digits) parts.push(`ph=${encodeURIComponent(digits)}`);
    }
    if (notes.length) {
      parts.push(`n=${encodeURIComponent(notes.join("|"))}`);
    }
    return parts.join("&");
  }

  function decodeCompactParams(slug, params, catalog) {
    const exParam = params.get("ex") || "";
    const byParam = (params.get("by") || "").replace(/-/g, " ").trim();
    const phParam = (params.get("ph") || "").trim();
    const notesParam = params.get("n") || "";

    const notesByPos = {};
    if (notesParam) {
      notesParam.split("|").forEach((entry) => {
        const sep = entry.indexOf(":");
        if (sep > 0) {
          notesByPos[Number(entry.slice(0, sep))] = entry.slice(sep + 1);
        }
      });
    }

    const items = exParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((tok, pos) => {
        const segs = tok.split(".");
        const headMatch = segs[0].match(/^(\d+)([lrb])?$/);
        if (!headMatch) return null;
        const idx = Number(headMatch[1]);
        const ex = catalog[idx];
        if (!ex) return null;

        const def = ex.default_prescription || {};
        let sets = def.sets || 3;
        let reps = def.reps || 10;
        let hold = def.hold_seconds || 0;
        const sideCode = headMatch[2] || defaultSideShort(ex);

        for (let k = 1; k < segs.length; k++) {
          const seg = segs[k];
          const sr = seg.match(/^(\d+)x(\d+)$/);
          const h = seg.match(/^(\d+)h$/);
          if (sr) {
            sets = Number(sr[1]);
            reps = Number(sr[2]);
          } else if (h) {
            hold = Number(h[1]);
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
          note: notesByPos[pos] || "",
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

  // Legacy v1 base64 decoder (backwards compatibility)
  function decodePlanV1(encoded, catalog) {
    const raw = JSON.parse(fromBase64Url(encoded));
    const items = (raw.i || []).map((entry) => {
      if (!Array.isArray(entry)) return null;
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
        side: V1_TO_SIDE[sideCode] || sideCode || "Both sides",
        note: note || "",
        instructions: ex.instructions || [],
        common_mistakes: ex.common_mistakes || [],
        stop_if: ex.stop_if || "",
        isCustom: false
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
    const query = encodeCompactParams(plan, catalog);
    const base = window.location.origin === "null"
      ? window.location.href.split("#")[0]
      : `${window.location.origin}${window.location.pathname}`;
    return `${base}#/${slug}?${query}`;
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

    try {
      if (params.get("ex")) {
        const plan = decodeCompactParams(slug, params, catalog);
        return plan.items.length
          ? { view: "patient", plan, slug }
          : { view: "invalid", plan: null, slug };
      }
      if (params.get("d")) {
        const plan = decodePlanV1(params.get("d"), catalog);
        return { view: "patient", plan, slug };
      }
      return { view: "doctor", plan: null, slug };
    } catch (err) {
      console.error("Invalid plan link:", err);
      return { view: "invalid", plan: null, slug };
    }
  }

  return {
    slugifyName,
    encodeCompactParams,
    decodeCompactParams,
    buildShareUrl,
    parseRouteFromHash
  };
})();
