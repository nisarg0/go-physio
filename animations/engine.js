/**
 * Go Physio — Parametric Clinical SVG Animation Engine
 * Unified vertical mobile portrait canvas (viewBox 0 0 280 250)
 * Anatomically proportional tapered limbs, 2-bone IK solver, smooth clinical phasing.
 */

window.GoPhysioEngine = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const REGISTRY = Object.create(null);

  function register(id, definition) {
    REGISTRY[id] = definition;
  }

  function get(id) {
    return Object.prototype.hasOwnProperty.call(REGISTRY, id) ? REGISTRY[id] : null;
  }

  function listIds() {
    return Object.keys(REGISTRY);
  }

  // Smooth cubic ease-in-out
  function ease(t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Standard 4-phase rehab cycle: Move -> Hold -> Return -> Rest
   * Returns { progress: 0..1, phase: 'move'|'hold'|'return'|'rest', label, holdRemainingSec, cyclePct, dotType }
   */
  function repCycle(tMs, opts) {
    const tMove = (opts && opts.moveMs) || 2000;
    const tHold = (opts && opts.holdMs != null) ? opts.holdMs : 3500;
    const tReturn = (opts && opts.returnMs) || 2000;
    const tRest = (opts && opts.restMs != null) ? opts.restMs : 900;
    const total = tMove + tHold + tReturn + tRest;
    const t = ((tMs % total) + total) % total;

    const moveLabel = (opts && opts.moveLabel) || "1. Move Slowly";
    const holdLabel = (opts && opts.holdLabel) || "2. Hold Steady";
    const returnLabel = (opts && opts.returnLabel) || "3. Return Slowly";
    const restLabel = (opts && opts.restLabel) || "Relax";

    if (t < tMove) {
      return {
        p: ease(t / tMove),
        phase: "move",
        label: moveLabel,
        holdRemainingSec: 0,
        cyclePct: (t / total) * 100,
        dotType: "primary"
      };
    }
    if (t < tMove + tHold) {
      const rem = Math.ceil((tMove + tHold - t) / 1000);
      return {
        p: 1,
        phase: "hold",
        label: holdLabel,
        holdRemainingSec: rem,
        cyclePct: (t / total) * 100,
        dotType: "success"
      };
    }
    if (t < tMove + tHold + tReturn) {
      return {
        p: 1 - ease((t - tMove - tHold) / tReturn),
        phase: "return",
        label: returnLabel,
        holdRemainingSec: 0,
        cyclePct: (t / total) * 100,
        dotType: "primary"
      };
    }
    return {
      p: 0,
      phase: "rest",
      label: restLabel,
      holdRemainingSec: 0,
      cyclePct: (t / total) * 100,
      dotType: "muted"
    };
  }

  /**
   * True 2-bone Inverse Kinematics solver.
   * bendDir: 'down' (+y), 'up' (-y), 'left' (-x), 'right' (+x)
   */
  function solve2BoneIK(sx, sy, tx, ty, L1, L2, bendDir) {
    const dx = tx - sx;
    const dy = ty - sy;
    const rawDist = Math.hypot(dx, dy) || 0.001;
    const d = Math.min(Math.max(rawDist, Math.abs(L1 - L2) + 0.5), L1 + L2 - 0.5);
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const mx = sx + (a * dx) / rawDist;
    const my = sy + (a * dy) / rawDist;

    const c1 = { x: mx + (h * dy) / rawDist, y: my - (h * dx) / rawDist };
    const c2 = { x: mx - (h * dy) / rawDist, y: my + (h * dx) / rawDist };

    if (bendDir === "cw") return c1;
    if (bendDir === "ccw") return c2;
    if (bendDir === "up") return c1.y < c2.y ? c1 : c2;
    if (bendDir === "left") return c1.x < c2.x ? c1 : c2;
    if (bendDir === "right") return c1.x > c2.x ? c1 : c2;
    return c1.y > c2.y ? c1 : c2; // default 'down'
  }

  /**
   * Returns an SVG path string for a smooth anatomically tapered limb capsule
   * from (x1, y1) with radius r1 to (x2, y2) with radius r2.
   * Gives natural organic muscle-to-joint tapering (e.g., wide thigh -> knee, wide upper arm -> elbow).
   */
  function limbPath(x1, y1, x2, y2, r1, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 0.001;
    const nx = -dy / len;
    const ny = dx / len;

    const p1x = x1 + nx * r1, p1y = y1 + ny * r1;
    const p2x = x2 + nx * r2, p2y = y2 + ny * r2;
    const p3x = x2 - nx * r2, p3y = y2 - ny * r2;
    const p4x = x1 - nx * r1, p4y = y1 - ny * r1;

    return (
      `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} ` +
      `L ${p2x.toFixed(1)} ${p2y.toFixed(1)} ` +
      `A ${r2.toFixed(1)} ${r2.toFixed(1)} 0 0 1 ${p3x.toFixed(1)} ${p3y.toFixed(1)} ` +
      `L ${p4x.toFixed(1)} ${p4y.toFixed(1)} ` +
      `A ${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${p1x.toFixed(1)} ${p1y.toFixed(1)} Z`
    );
  }

  /**
   * Helper to set tapered limb path on an existing <path> element.
   */
  function setLimb(el, x1, y1, x2, y2, r1, r2) {
    if (!el) return;
    el.setAttribute("d", limbPath(x1, y1, x2, y2, r1, r2));
  }

  /**
   * Shared SVG <defs> injected into every canvas for uniform clinical muscle & joint highlights.
   */
  function sharedDefs(prefix) {
    const p = prefix || "gp";
    return `
      <defs>
        <radialGradient id="${p}-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.6" />
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="${p}-success-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--success)" stop-opacity="0.65" />
          <stop offset="100%" stop-color="var(--success)" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${p}-muscle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.18" />
          <stop offset="55%" stop-color="var(--primary)" stop-opacity="0.88" />
          <stop offset="100%" stop-color="var(--success)" stop-opacity="0.92" />
        </linearGradient>
      </defs>
    `;
  }

  /**
   * Creates a live controllable player inside a container SVG element.
   * callbacks: { onState({ label, badge, dotType, cyclePct }) }
   */
  function mount(svgEl, exerciseId, options) {
    const def = get(exerciseId);
    if (!def) {
      svgEl.textContent = "";
      const txt = document.createElementNS(SVG_NS, "text");
      txt.setAttribute("x", "140");
      txt.setAttribute("y", "125");
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("fill", "var(--muted-foreground)");
      txt.setAttribute("font-size", "12");
      txt.textContent = "Animation preview unavailable";
      svgEl.appendChild(txt);
      return { destroy() {}, setPlaying() {}, setSpeed() {}, setGuides() {}, setHoldSeconds() {} };
    }

    const opts = Object.assign({
      playing: true,
      speed: 1.0,
      guides: true,
      holdSeconds: null,
      onState: null
    }, options || {});

    const uid = "gp" + Math.random().toString(36).slice(2, 7);
    svgEl.setAttribute("viewBox", "0 0 280 250");
    svgEl.innerHTML = sharedDefs(uid) + def.markup(uid);

    const ctx = {
      svg: svgEl,
      uid,
      $: (sel) => svgEl.querySelector(sel),
      guidesEl: svgEl.querySelector("[data-guides]"),
      setLimb,
      limbPath,
      solve2BoneIK,
      ease,
      lerp,
      repCycle
    };

    if (def.init) def.init(ctx);

    let elapsed = 0;
    let lastTs = performance.now();
    let rafId = null;
    let destroyed = false;

    function updateGuideVisibility() {
      const g = svgEl.querySelectorAll("[data-guides]");
      g.forEach((node) => {
        node.style.display = opts.guides ? "inline" : "none";
      });
    }
    updateGuideVisibility();

    function frame(now) {
      if (destroyed) return;
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;
      if (opts.playing) {
        elapsed += dt * opts.speed;
      }
      const state = def.update(ctx, elapsed, {
        guides: opts.guides,
        holdMs: opts.holdSeconds != null ? opts.holdSeconds * 1000 : undefined
      });
      if (opts.onState && state) {
        opts.onState(state);
      }
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    return {
      setPlaying(val) { opts.playing = !!val; },
      setSpeed(val) { opts.speed = Number(val) || 1.0; },
      setGuides(val) { opts.guides = !!val; updateGuideVisibility(); },
      setHoldSeconds(sec) { opts.holdSeconds = sec; elapsed = 0; },
      reset() { elapsed = 0; },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  return {
    register,
    get,
    listIds,
    ease,
    lerp,
    repCycle,
    solve2BoneIK,
    limbPath,
    setLimb,
    mount
  };
})();
