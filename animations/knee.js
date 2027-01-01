/**
 * Go Physio — Knee Rehabilitation Clinical Vector Animations (10 Exercises)
 * Unified portrait canvas: viewBox="0 0 280 250"
 * Anatomically tapered limbs (femur ~1.26x tibia), exact 2-bone IK, semantic CSS variables.
 */

(function () {
  const E = window.GoPhysioEngine;
  if (!E) return;

  const DEG = Math.PI / 180;

  function f1(n) {
    return Number(n).toFixed(1);
  }

  function setJoint(el, x, y) {
    if (!el) return;
    el.setAttribute("cx", f1(x));
    el.setAttribute("cy", f1(y));
  }

  function setPos(el, x, y) {
    if (!el) return;
    el.setAttribute("x", f1(x));
    el.setAttribute("y", f1(y));
  }

  function setLine(el, x1, y1, x2, y2) {
    if (!el) return;
    el.setAttribute("x1", f1(x1));
    el.setAttribute("y1", f1(y1));
    el.setAttribute("x2", f1(x2));
    el.setAttribute("y2", f1(y2));
  }

  /**
   * Sculpted anatomical foot silhouette pivoting around ankle (ax, ay).
   * angleRad: 0 = sole horizontal facing +x (right).
   * dir: +1 facing right, -1 facing left.
   * For supine feet pointing upward, pass angleRad ~ -Math.PI/2 (or adjust accordingly).
   */
  function footPath(ax, ay, angleRad, scale) {
    const s = scale || 1;
    const c = Math.cos(angleRad);
    const sn = Math.sin(angleRad);
    // Local points around ankle (0,0): heel at (-7, +7), sole flat to ball (+12, +7), toe (+19, +5.5), instep (+8, -1), back ankle (-5, -1)
    const pts = [
      [-5.2, -1.0],
      [6.5, -0.5],
      [17.5, 3.2],
      [18.8, 6.2],
      [12.0, 7.2],
      [-5.5, 7.2],
      [-7.4, 4.2]
    ];
    const tr = pts.map(([lx, ly]) => {
      const x = ax + (lx * c - ly * sn) * s;
      const y = ay + (lx * sn + ly * c) * s;
      return `${f1(x)} ${f1(y)}`;
    });
    return `M ${tr[0]} Q ${tr[1]} ${tr[2]} Q ${tr[3]} ${tr[4]} L ${tr[5]} Q ${tr[6]} ${tr[0]} Z`;
  }

  /**
   * Sculpted supine foot (heel resting on mat, toes pointing generally up).
   * dorsiflexDeg: 0 = neutral upward, positive = toes pull back toward head (shin).
   */
  function supineFootPath(ax, ay, shinAngleRad, dorsiflexDeg, scale) {
    // Foot sole is roughly perpendicular to shin, heel on +y (bottom) side, toes on -y (top) side.
    const s = scale || 1;
    const angle = shinAngleRad - (90 + (dorsiflexDeg || 0)) * DEG;
    return footPath(ax, ay, angle, s);
  }

  /**
   * Organic muscle belly highlight path hugging one side of a limb segment (x1,y1)->(x2,y2).
   * side: +1 uses left normal (uy, -ux) -> anterior/top for right-facing supine/seated/standing thigh;
   *       -1 uses right normal (-uy, ux) -> posterior/back (e.g. calf/hamstring for right-facing leg).
   */
  function muscleHighlightPath(x1, y1, x2, y2, side, innerOff, peakOff, startT, endT) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = uy * side;
    const ny = -ux * side;

    const t0 = startT != null ? startT : 0.14;
    const t1 = endT != null ? endT : 0.86;
    const tm = (t0 + t1) * 0.5;

    const sx = x1 + dx * t0 + nx * innerOff;
    const sy = y1 + dy * t0 + ny * innerOff;
    const ex = x1 + dx * t1 + nx * (innerOff * 0.8);
    const ey = y1 + dy * t1 + ny * (innerOff * 0.8);

    const cOutX = x1 + dx * tm + nx * (innerOff + peakOff);
    const cOutY = y1 + dy * tm + ny * (innerOff + peakOff);
    const cInX = x1 + dx * tm + nx * (innerOff * 0.25);
    const cInY = y1 + dy * tm + ny * (innerOff * 0.25);

    return (
      `M ${f1(sx)} ${f1(sy)} ` +
      `Q ${f1(cOutX)} ${f1(cOutY)} ${f1(ex)} ${f1(ey)} ` +
      `Q ${f1(cInX)} ${f1(cInY)} ${f1(sx)} ${f1(sy)} Z`
    );
  }

  /**
   * Dotted SVG arc path centered at (cx, cy) with radius r from a1Deg to a2Deg.
   * Standard SVG screen angles (0 = +x right, 90 = +y down, -90 = -y up).
   */
  function arcPath(cx, cy, r, a1Deg, a2Deg) {
    const r1 = a1Deg * DEG;
    const r2 = a2Deg * DEG;
    const x1 = cx + r * Math.cos(r1);
    const y1 = cy + r * Math.sin(r1);
    const x2 = cx + r * Math.cos(r2);
    const y2 = cy + r * Math.sin(r2);
    const diff = a2Deg - a1Deg;
    const largeArc = Math.abs(diff) > 180 ? 1 : 0;
    const sweep = diff >= 0 ? 1 : 0;
    return `M ${f1(x1)} ${f1(y1)} A ${f1(r)} ${f1(r)} 0 ${largeArc} ${sweep} ${f1(x2)} ${f1(y2)}`;
  }

  /**
   * Crisp arrowhead polygon points pointing along angleDeg at tip (tx, ty).
   */
  function arrowHead(tx, ty, angleDeg, size) {
    const s = size || 6;
    const rad = angleDeg * DEG;
    const a1 = rad + 2.55;
    const a2 = rad - 2.55;
    const x1 = tx + s * Math.cos(a1);
    const y1 = ty + s * Math.sin(a1);
    const x2 = tx + s * Math.cos(a2);
    const y2 = ty + s * Math.sin(a2);
    return `M ${f1(x1)} ${f1(y1)} L ${f1(tx)} ${f1(ty)} L ${f1(x2)} ${f1(y2)}`;
  }

  /**
   * Elastic resistance band path from (x1, y1) to (x2, y2) with slight gravity sag when relaxed.
   */
  function bandPath(x1, y1, x2, y2, tension) {
    const mx = (x1 + x2) * 0.5;
    const sag = (1 - Math.max(0, Math.min(1, tension))) * 7.5;
    const my = (y1 + y2) * 0.5 + sag;
    return `M ${f1(x1)} ${f1(y1)} Q ${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}`;
  }

  /**
   * Shared supine mat & head pillow base markup (mat top at matY).
   */
  function supineMatMarkup(matY) {
    return `
      <line x1="16" y1="${matY + 8}" x2="264" y2="${matY + 8}" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
      <rect x="20" y="${matY}" width="240" height="8" rx="4" fill="var(--muted-foreground)" fill-opacity="0.22" stroke="var(--border)" stroke-width="1.2" />
      <path d="M 24 ${matY} Q 25 ${matY - 12} 41 ${matY - 11} Q 57 ${matY - 10} 60 ${matY} Z"
            fill="var(--muted-foreground)" fill-opacity="0.32" stroke="var(--border)" stroke-width="1.2" />
    `;
  }

  /**
   * Shared supine upper body markup (head on left looking up, torso resting along mat).
   */
  function supineTorsoMarkup(matY) {
    const hy = matY - 8;
    const sy = matY - 10;
    const headY = matY - 20;
    return `
      <g class="gp-body">
        <!-- Subtle neck -->
        <path d="${E.limbPath(51, headY + 4, 65, sy, 4.6, 5.2)}" fill="var(--foreground)" fill-opacity="0.86" />
        <!-- Head with subtle nose/brow upward profile -->
        <circle cx="42" cy="${headY}" r="11.5" fill="var(--foreground)" fill-opacity="0.90" />
        <path d="M 43 ${headY - 11.2} Q 48 ${headY - 13.5} 47 ${headY - 8.5}" fill="var(--foreground)" fill-opacity="0.90" />
        <!-- Tapered supine torso (shoulder to hip) -->
        <path d="${E.limbPath(64, sy, 120, hy, 10.2, 9.4)}" fill="var(--foreground)" fill-opacity="0.88" />
        <!-- Resting near arm (humerus 36, forearm 29) -->
        <path d="${E.limbPath(68, sy + 1, 98, sy + 5, 4.8, 3.8)}" fill="var(--foreground)" fill-opacity="0.44" />
        <path d="${E.limbPath(98, sy + 5, 124, hy + 4, 3.8, 2.8)}" fill="var(--foreground)" fill-opacity="0.44" />
      </g>
    `;
  }

  /**
   * Format phase badge cleanly for UI pill.
   */
  function holdBadge(cycle, defaultWord) {
    if (cycle.phase === "hold" && cycle.holdRemainingSec > 0) {
      return `Hold ${cycle.holdRemainingSec}s`;
    }
    return defaultWord || "";
  }

  // =========================================================================
  // 1. KNEE QUAD SETS (Static Quads — Supine with Small Rolled Towel)
  // =========================================================================
  E.register("knee_quad_sets", {
    markup(uid) {
      const matY = 200;
      const hx = 120, hy = 192;
      // Background gently bent unaffected leg (femur 56, tibia 44)
      const bgAnkX = 202, bgAnkY = 193;
      const bgK = E.solve2BoneIK(hx, hy, bgAnkX, bgAnkY, 56, 44, "up");
      return `
        ${supineMatMarkup(matY)}

        <!-- Background unaffected leg (gently bent, muted) -->
        <g opacity="0.28">
          <path d="${E.limbPath(hx, hy, bgK.x, bgK.y, 8.8, 6.0)}" fill="var(--foreground)" />
          <path d="${E.limbPath(bgK.x, bgK.y, bgAnkX, bgAnkY, 5.8, 3.9)}" fill="var(--foreground)" />
          <path d="${footPath(bgAnkX, bgAnkY, 0, 0.92)}" fill="var(--foreground)" />
        </g>

        ${supineTorsoMarkup(matY)}

        <!-- Small rolled towel under active knee -->
        <g data-towel>
          <ellipse data-towel-body cx="174" cy="193" rx="12" ry="7" fill="var(--muted-foreground)" fill-opacity="0.38" stroke="var(--muted-foreground)" stroke-opacity="0.72" stroke-width="1.5" />
          <ellipse data-towel-core cx="174" cy="193" rx="5.5" ry="3.2" fill="none" stroke="var(--muted-foreground)" stroke-opacity="0.65" stroke-width="1.2" />
        </g>

        <!-- Muscle glow & quadriceps activation highlight -->
        <ellipse data-quad-glow cx="148" cy="178" rx="28" ry="14" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active affected leg -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path data-foot fill="var(--primary)" />

        <!-- Subtle patella / kneecap draw-up indicator -->
        <ellipse data-patella cx="174" cy="176" rx="4.2" ry="2.2" fill="var(--success)" opacity="0.3" />

        <!-- Active joints -->
        <circle data-j-hip cx="${hx}" cy="${hy}" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="174" cy="182" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle data-j-ankle cx="218" cy="193" r="3.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Downward press arrows into towel -->
          <g data-press-arrows opacity="0.35">
            <line x1="168" y1="150" x2="168" y2="168" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" />
            <path d="${arrowHead(168, 170, 90, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            <line x1="180" y1="150" x2="180" y2="168" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" />
            <path d="${arrowHead(180, 170, 90, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <!-- Subtle toe pull-back arc -->
          <path data-toe-arc d="${arcPath(218, 193, 25, -78, -112)}" fill="none" stroke="var(--primary)" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.55" />
          <path data-toe-arrow d="${arrowHead(208, 170, 165, 5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />

          <text x="150" y="132" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Press knee into towel</text>
          <text data-cue-sub x="150" y="228" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Tighten front thigh • Pull toes up</text>
        </g>
      `;
    },

    init(ctx) {
      ctx.el = {
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        patella: ctx.$("[data-patella]"),
        towelBody: ctx.$("[data-towel-body]"),
        towelCore: ctx.$("[data-towel-core]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        pressArrows: ctx.$("[data-press-arrows]"),
        toeArc: ctx.$("[data-toe-arc]"),
        toeArrow: ctx.$("[data-toe-arrow]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 4000;
      const c = ctx.repCycle(tMs, {
        moveMs: 1400,
        holdMs,
        returnMs: 1400,
        restMs: 900,
        moveLabel: "1. Press Knee Down",
        holdLabel: "2. Hold Quad Tight",
        returnLabel: "3. Relax Slowly",
        restLabel: "Rest"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      const hx = 120, hy = 192;
      const L1 = 56, L2 = 44; // Femur/tibia ratio = 1.273
      // Thigh gently presses straight down into towel
      const thighDeg = ctx.lerp(-11.0, -2.2, p);
      const thighRad = thighDeg * DEG;
      const kx = hx + L1 * Math.cos(thighRad);
      const ky = hy + L1 * Math.sin(thighRad);

      // Heel rests on mat (ay = 193.2) and glides 2.5px right as knee flattens
      const ay = 193.2;
      const dyShin = ay - ky;
      const dxShin = Math.sqrt(Math.max(1, L2 * L2 - dyShin * dyShin));
      const ax = kx + dxShin;
      const shinRad = Math.atan2(dyShin, dxShin);

      // Compress rolled towel cleanly under back of knee
      const matY = 200;
      const kneeBackY = ky + 5.8;
      const towelH = Math.max(4.6, matY - kneeBackY);
      const towelRy = towelH * 0.5;
      const towelRx = ctx.lerp(11.5, 14.2, p);
      const towelCy = matY - towelRy;

      ctx.el.towelBody.setAttribute("cx", f1(kx));
      ctx.el.towelBody.setAttribute("cy", f1(towelCy));
      ctx.el.towelBody.setAttribute("rx", f1(towelRx));
      ctx.el.towelBody.setAttribute("ry", f1(towelRy));
      ctx.el.towelCore.setAttribute("cx", f1(kx));
      ctx.el.towelCore.setAttribute("cy", f1(towelCy));
      ctx.el.towelCore.setAttribute("rx", f1(towelRx * 0.45));
      ctx.el.towelCore.setAttribute("ry", f1(towelRy * 0.45));

      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 9.0, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 6.0, 4.0);
      ctx.el.foot.setAttribute("d", supineFootPath(ax, ay, shinRad, ctx.lerp(2, 16, p), 0.96));

      // Strong anterior quad activation highlight along top of thigh
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.5, 7.5 + pulse * 1.5, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(p * (0.78 + pulse * 0.22)));

      ctx.el.quadGlow.setAttribute("cx", f1((hx + kx) * 0.5));
      ctx.el.quadGlow.setAttribute("cy", f1((hy + ky) * 0.5 - 7));
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.65 + pulse * 0.3)));

      // Patella draws subtly upward toward hip during contraction
      ctx.el.patella.setAttribute("cx", f1(kx - 2.2 * p));
      ctx.el.patella.setAttribute("cy", f1(ky - 5.5));
      ctx.el.patella.setAttribute("opacity", f1(0.2 + p * 0.75));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);
      setJoint(ctx.el.jAnkle, ax, ay);

      // Press arrows intensify on downward press
      ctx.el.pressArrows.setAttribute("opacity", f1(0.28 + p * 0.72));
      ctx.el.pressArrows.setAttribute("transform", `translate(0, ${f1(p * 6)})`);
      ctx.el.toeArc.setAttribute("opacity", f1(0.25 + p * 0.65));
      ctx.el.toeArrow.setAttribute("opacity", f1(0.25 + p * 0.65));

      return {
        label: c.label,
        badge: holdBadge(c, c.phase === "move" ? "Squeeze" : c.phase === "return" ? "Release" : "Rest"),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 2. KNEE HEEL SLIDES (Supine Knee Flexion Slide — Exact 2-Bone IK)
  // =========================================================================
  E.register("knee_heel_slides", {
    markup(uid) {
      const matY = 200;
      const hx = 120, hy = 192;
      return `
        ${supineMatMarkup(matY)}

        <!-- Background unaffected leg (relaxed straight, muted) -->
        <g opacity="0.26">
          <path d="${E.limbPath(hx, hy, 176, 192.5, 8.8, 6.0)}" fill="var(--foreground)" />
          <path d="${E.limbPath(176, 192.5, 220, 193.5, 5.8, 3.9)}" fill="var(--foreground)" />
          <path d="${supineFootPath(220, 193.5, 0.02, 0, 0.92)}" fill="var(--foreground)" />
        </g>

        ${supineTorsoMarkup(matY)}

        <!-- Sliding towel pad under active heel -->
        <rect data-slide-pad x="210" y="196" width="18" height="4.5" rx="2.2" fill="var(--muted-foreground)" fill-opacity="0.55" />

        <!-- Subtle knee mobility glow -->
        <circle data-knee-glow cx="176" cy="186" r="22" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active affected leg -->
        <path data-femur fill="var(--primary)" />
        <path data-tibia fill="var(--primary)" />
        <path data-foot fill="var(--primary)" />

        <!-- Active joints -->
        <circle data-j-hip cx="${hx}" cy="${hy}" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="176" cy="188" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle data-j-ankle cx="219" cy="193" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Heel glide track on mat -->
          <line x1="173" y1="215" x2="221" y2="215" stroke="var(--primary)" stroke-width="2" stroke-dasharray="4 3" opacity="0.7" />
          <path data-dir-arrow d="${arrowHead(174, 215, 180, 6)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

          <text data-angle-txt x="152" y="122" text-anchor="middle" fill="var(--primary)" font-size="13" font-weight="700">0° bend</text>
          <text x="154" y="234" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Keep heel sliding on mat</text>
        </g>
      `;
    },

    init(ctx) {
      ctx.el = {
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        slidePad: ctx.$("[data-slide-pad]"),
        kneeGlow: ctx.$("[data-knee-glow]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        dirArrow: ctx.$("[data-dir-arrow]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 3000;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs,
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Slide Heel In",
        holdLabel: "2. Hold Gentle Bend",
        returnLabel: "3. Slide Straight",
        restLabel: "Relax"
      });

      const p = c.p;
      const hx = 120, hy = 192;
      const L1 = 56, L2 = 44; // Femur/tibia ratio = 1.273

      // Heel stays strictly on mat surface (ay = 193.2)
      const ay = 193.2;
      const axStart = 219.5; // straight leg
      const axEnd = 174.5;   // comfortable ~115° clinical knee bend
      const ax = ctx.lerp(axStart, axEnd, p);

      let kx, ky;
      if (p < 0.015) {
        // Perfectly flat straight rest at p=0 without IK clamp kink
        const kRaw = ctx.solve2BoneIK(hx, hy, ax, ay, L1, L2, "up");
        const blend = p / 0.015;
        kx = ctx.lerp(hx + L1, kRaw.x, blend);
        ky = ctx.lerp(hy + 0.6, kRaw.y, blend);
      } else {
        const k = ctx.solve2BoneIK(hx, hy, ax, ay, L1, L2, "up");
        kx = k.x;
        ky = k.y;
      }

      // Compute exact anatomical knee flexion angle (0° straight -> ~115° bent)
      const v1x = hx - kx, v1y = hy - ky;
      const v2x = ax - kx, v2y = ay - ky;
      const dot = (v1x * v2x + v1y * v2y) / ((Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1);
      const internalDeg = Math.acos(Math.max(-1, Math.min(1, dot))) / DEG;
      const flexDeg = Math.max(0, Math.round(180 - internalDeg));

      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 9.0, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 6.0, 4.0);

      // Foot transitions cleanly from upright heel-rest to planted sole as knee bends
      const footAngleRad = ctx.lerp(-86 * DEG, 0, Math.min(1, p * 1.4));
      ctx.el.foot.setAttribute("d", footPath(ax, ay, footAngleRad, 0.94));

      // Sliding towel pad follows heel on mat
      ctx.el.slidePad.setAttribute("x", f1(ax - 9));

      // Joint markers & glow
      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);
      setJoint(ctx.el.jAnkle, ax, ay);

      ctx.el.kneeGlow.setAttribute("cx", f1(kx));
      ctx.el.kneeGlow.setAttribute("cy", f1(ky));
      ctx.el.kneeGlow.setAttribute("opacity", f1(p * 0.65));

      // Direction arrow points left during slide in, right during slide out
      if (c.phase === "return") {
        ctx.el.dirArrow.setAttribute("d", arrowHead(221, 215, 0, 6));
      } else {
        ctx.el.dirArrow.setAttribute("d", arrowHead(174, 215, 180, 6));
      }

      ctx.el.angleTxt.setAttribute("x", f1(kx));
      ctx.el.angleTxt.setAttribute("y", f1(ky - 16));
      ctx.el.angleTxt.textContent = `${flexDeg}° bend`;

      return {
        label: c.label,
        badge: holdBadge(c, `${flexDeg}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 3. KNEE STRAIGHT LEG RAISE (SLR — Supine, 100% Locked Straight Lift)
  // =========================================================================
  E.register("knee_straight_leg_raise", {
    markup(uid) {
      const matY = 200;
      const hx = 120, hy = 192;
      // Unaffected leg bent with foot flat (protects lower back; opposite knee target height ~45°)
      const bgAnkX = 188, bgAnkY = 193;
      const bgK = E.solve2BoneIK(hx, hy, bgAnkX, bgAnkY, 56, 44, "up");

      return `
        ${supineMatMarkup(matY)}

        <!-- Unaffected leg bent with foot flat on mat -->
        <g opacity="0.33">
          <path d="${E.limbPath(hx, hy, bgK.x, bgK.y, 8.8, 6.0)}" fill="var(--foreground)" />
          <path d="${E.limbPath(bgK.x, bgK.y, bgAnkX, bgAnkY, 5.8, 3.9)}" fill="var(--foreground)" />
          <path d="${footPath(bgAnkX, bgAnkY, 0, 0.94)}" fill="var(--foreground)" />
        </g>

        ${supineTorsoMarkup(matY)}

        <!-- Clinical guides behind active leg -->
        <g data-guides>
          <!-- Opposite bent knee target height line -->
          <line x1="${f1(bgK.x)}" y1="${f1(bgK.y)}" x2="215" y2="${f1(bgK.y)}" stroke="var(--muted-foreground)" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.6" />
          <text x="218" y="${f1(bgK.y + 4)}" text-anchor="start" fill="var(--muted-foreground)" font-size="12" font-weight="500">Target</text>

          <!-- Dotted 0° -> 45° elevation arc -->
          <path d="${arcPath(hx, hy, 102, -3, -46)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.7" />
          <path d="${arrowHead(hx + 102 * Math.cos(-46 * DEG), hy + 102 * Math.sin(-46 * DEG), -136, 6)}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.8" />

          <text x="150" y="64" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Keep knee locked straight</text>
          <text data-angle-txt x="234" y="122" text-anchor="middle" fill="var(--primary)" font-size="13" font-weight="700">0°</text>
          <text x="140" y="228" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Match height of bent knee</text>
        </g>

        <!-- Quad glow -->
        <ellipse data-quad-glow cx="148" cy="184" rx="26" ry="12" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active 100% locked straight leg -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path data-foot fill="var(--primary)" />

        <!-- Locked knee ring cue -->
        <circle data-lock-ring cx="176" cy="192" r="8.5" fill="none" stroke="var(--success)" stroke-width="1.6" stroke-dasharray="3 2" opacity="0" />

        <!-- Active joints -->
        <circle data-j-hip cx="${hx}" cy="${hy}" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="176" cy="192" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle data-j-ankle cx="220" cy="192" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        lockRing: ctx.$("[data-lock-ring]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 3500;
      const c = ctx.repCycle(tMs, {
        moveMs: 2000,
        holdMs,
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Lock & Lift Straight",
        holdLabel: "2. Hold Steady",
        returnLabel: "3. Lower Slowly",
        restLabel: "Relax"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      const hx = 120, hy = 192;
      const L1 = 56, L2 = 44; // Femur/tibia ratio = 1.273
      // Strictly collinear 180° locked leg elevating 0° -> 45°
      const elevDeg = ctx.lerp(0, 45, p);
      const rad = -elevDeg * DEG;

      const kx = hx + L1 * Math.cos(rad);
      const ky = hy + L1 * Math.sin(rad);
      const ax = hx + (L1 + L2) * Math.cos(rad);
      const ay = hy + (L1 + L2) * Math.sin(rad);

      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 9.0, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 6.0, 4.0);
      // Toes pulled slightly toward shin throughout lift
      const dorsi = ctx.lerp(4, 15, Math.min(1, p * 2.2));
      ctx.el.foot.setAttribute("d", supineFootPath(ax, ay, rad, dorsi, 0.95));

      // Strong quad activation engages immediately on lift and stays active during hold
      const quadStrength = c.phase === "rest" ? 0.08 : Math.min(1, 0.35 + p * 0.65);
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.5, 7.2 + pulse * 1.4, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(quadStrength * (0.82 + pulse * 0.18)));

      const qx = (hx + kx) * 0.5;
      const qy = (hy + ky) * 0.5;
      ctx.el.quadGlow.setAttribute("cx", f1(qx));
      ctx.el.quadGlow.setAttribute("cy", f1(qy));
      ctx.el.quadGlow.setAttribute("transform", `rotate(${f1(-elevDeg)} ${f1(qx)} ${f1(qy)})`);
      ctx.el.quadGlow.setAttribute("opacity", f1(quadStrength * 0.65));

      ctx.el.lockRing.setAttribute("cx", f1(kx));
      ctx.el.lockRing.setAttribute("cy", f1(ky));
      ctx.el.lockRing.setAttribute("opacity", f1(c.phase === "rest" ? 0 : 0.35 + p * 0.6));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);
      setJoint(ctx.el.jAnkle, ax, ay);

      const degInt = Math.round(elevDeg);
      ctx.el.angleTxt.textContent = `${degInt}°`;

      return {
        label: c.label,
        badge: holdBadge(c, `${degInt}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 4. KNEE SHORT ARC QUADS (SAQ — Supine Over Large Rolled Towel / Bolster)
  // =========================================================================
  E.register("knee_short_arc_quads", {
    markup(uid) {
      const matY = 204;
      const hx = 120, hy = 196;
      const thighRad = -16 * DEG;
      const kx = hx + 56 * Math.cos(thighRad); // 173.8
      const ky = hy + 56 * Math.sin(thighRad); // 180.6
      return `
        ${supineMatMarkup(matY)}

        <!-- Background unaffected leg resting flat on mat -->
        <g opacity="0.26">
          <path d="${E.limbPath(hx, hy, 176, 196.5, 8.8, 6.0)}" fill="var(--foreground)" />
          <path d="${E.limbPath(176, 196.5, 220, 197.5, 5.8, 3.9)}" fill="var(--foreground)" />
          <path d="${supineFootPath(220, 197.5, 0.02, 0, 0.92)}" fill="var(--foreground)" />
        </g>

        ${supineTorsoMarkup(matY)}

        <!-- Large thick bolster / rolled bath towel firmly under active knee -->
        <g>
          <ellipse cx="${f1(kx)}" cy="193.5" rx="14.5" ry="10.5" fill="var(--muted-foreground)" fill-opacity="0.34" stroke="var(--muted-foreground)" stroke-opacity="0.72" stroke-width="1.6" />
          <ellipse cx="${f1(kx)}" cy="193.5" rx="9" ry="6.2" fill="none" stroke="var(--muted-foreground)" stroke-opacity="0.52" stroke-width="1.2" />
          <ellipse cx="${f1(kx)}" cy="193.5" rx="3.8" ry="2.6" fill="none" stroke="var(--muted-foreground)" stroke-opacity="0.52" stroke-width="1.2" />
        </g>

        <!-- Clinical guides -->
        <g data-guides>
          <!-- Short-arc dotted trajectory centered at fixed knee pivot -->
          <path d="${arcPath(kx, ky, 46, 26, -16)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.75" />
          <path d="${arrowHead(kx + 46 * Math.cos(-16 * DEG), ky + 46 * Math.sin(-16 * DEG), -106, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />

          <text data-angle-txt x="234" y="160" text-anchor="middle" fill="var(--primary)" font-size="13" font-weight="700">136°</text>
          <text x="152" y="122" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Keep knee anchored on bolster</text>
          <text x="152" y="232" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Lift heel until knee locks straight</text>
        </g>

        <!-- Quad glow -->
        <ellipse data-quad-glow cx="147" cy="182" rx="28" ry="13" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active affected leg (thigh stationary on bolster, shin lifts to lockout) -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path data-foot fill="var(--primary)" />

        <!-- Active joints -->
        <circle data-j-hip cx="${hx}" cy="${hy}" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="${f1(kx)}" cy="${f1(ky)}" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.4" />
        <circle data-j-ankle cx="212" cy="200" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 4000;
      const c = ctx.repCycle(tMs, {
        moveMs: 1800,
        holdMs,
        returnMs: 1800,
        restMs: 900,
        moveLabel: "1. Lift Heel Straight",
        holdLabel: "2. Hold Full Lockout",
        returnLabel: "3. Lower Heel Slowly",
        restLabel: "Relax"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      const hx = 120, hy = 196;
      const L1 = 56, L2 = 44; // Femur/tibia ratio = 1.273
      const thighDeg = -16;
      const thighRad = thighDeg * DEG;

      // Knee stays firmly planted on the bolster
      const kx = hx + L1 * Math.cos(thighRad);
      const ky = hy + L1 * Math.sin(thighRad);

      // Shin pivots cleanly from +28° (heel resting on mat) to -16° (180° full straight!)
      const shinDeg = ctx.lerp(28, -16, p);
      const shinRad = shinDeg * DEG;
      const ax = kx + L2 * Math.cos(shinRad);
      const ay = ky + L2 * Math.sin(shinRad);

      const kneeInternalDeg = Math.round(180 - (shinDeg - thighDeg));

      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 9.0, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 6.0, 4.0);
      ctx.el.foot.setAttribute("d", supineFootPath(ax, ay, shinRad, ctx.lerp(0, 14, p), 0.95));

      // Intense quad glow peaking at full knee lockout
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.5, 7.6 + pulse * 1.6, 0.10, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(0.12 + p * (0.72 + pulse * 0.16)));

      const qx = (hx + kx) * 0.5;
      const qy = (hy + ky) * 0.5 - 6;
      ctx.el.quadGlow.setAttribute("cx", f1(qx));
      ctx.el.quadGlow.setAttribute("cy", f1(qy));
      ctx.el.quadGlow.setAttribute("transform", `rotate(${f1(thighDeg)} ${f1(qx)} ${f1(qy)})`);
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.72 + pulse * 0.25)));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);
      setJoint(ctx.el.jAnkle, ax, ay);

      ctx.el.angleTxt.textContent = `${kneeInternalDeg}°`;

      return {
        label: c.label,
        badge: holdBadge(c, `${kneeInternalDeg}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 5. KNEE SEATED KNEE EXTENSION (Long Arc Quads — Upright on Chair)
  // =========================================================================
  E.register("knee_seated_knee_extension", {
    markup(uid) {
      // Floor at y=216, Seat top at y=168, L_FEMUR=60, L_TIBIA=47 (ratio 1.277)
      const hx = 84, hy = 159;
      const kx = 144, ky = 161;
      // Stabilizing arm resting gently on chair seat edge
      const armE = E.solve2BoneIK(82, 102, 114, 162, 37, 30, "left");
      return `
        <!-- Floor -->
        <line x1="20" y1="216" x2="260" y2="216" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />

        <!-- Sturdy clinical chair (left) -->
        <g opacity="0.58">
          <!-- Backrest post & cushion -->
          <rect x="52" y="88" width="7" height="128" rx="3.5" fill="var(--muted-foreground)" />
          <rect x="58" y="92" width="10" height="54" rx="4" fill="var(--muted-foreground)" fill-opacity="0.55" />
          <!-- Seat & front leg -->
          <rect x="52" y="168" width="84" height="9" rx="4" fill="var(--muted-foreground)" />
          <rect x="126" y="175" width="7" height="41" rx="3" fill="var(--muted-foreground)" />
          <!-- Crossbar -->
          <line x1="59" y1="196" x2="128" y2="196" stroke="var(--muted-foreground)" stroke-width="3.5" stroke-linecap="round" />
        </g>

        <!-- Background resting leg (flat on floor, muted) -->
        <g opacity="0.28">
          <path d="${E.limbPath(hx + 3, hy + 1, kx + 3, ky + 1, 9.2, 6.4)}" fill="var(--foreground)" />
          <path d="${E.limbPath(kx + 3, ky + 1, kx + 3, 208.5, 6.0, 4.1)}" fill="var(--foreground)" />
          <path d="${footPath(kx + 3, 208.5, 0, 0.96)}" fill="var(--foreground)" />
        </g>

        <!-- Upright torso & head -->
        <g>
          <path d="${E.limbPath(80, 99, 82, 84, 5.0, 5.4)}" fill="var(--foreground)" fill-opacity="0.88" />
          <circle cx="84" cy="72" r="13" fill="var(--foreground)" fill-opacity="0.90" />
          <path d="M 96.2 70 Q 99.5 72.5 96.2 75.5" fill="var(--foreground)" fill-opacity="0.90" />
          <path d="${E.limbPath(80, 99, hx, hy, 10.8, 10.0)}" fill="var(--foreground)" fill-opacity="0.88" />
        </g>

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Concentric 90° -> 178° extension arc -->
          <path d="${arcPath(kx, ky, 55, 88, 2)}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="4 4" opacity="0.72" />
          <path d="${arrowHead(kx + 55 * Math.cos(2 * DEG), ky + 55 * Math.sin(2 * DEG), -88, 6)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />

          <text data-angle-txt x="206" y="206" text-anchor="middle" fill="var(--primary)" font-size="14" font-weight="700">90°</text>
          <text x="176" y="102" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Straighten smoothly</text>
          <text x="148" y="236" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Sit tall • Tighten front thigh</text>
        </g>

        <!-- Quad glow -->
        <ellipse data-quad-glow cx="114" cy="151" rx="30" ry="13" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active working leg (longer tapered femur flat on seat, shorter tibia extending) -->
        <path data-femur d="${E.limbPath(hx, hy, kx, ky, 9.5, 6.6)}" fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path data-foot fill="var(--primary)" />

        <!-- Stabilizing arm on chair edge -->
        <g opacity="0.72">
          <path d="${E.limbPath(82, 102, armE.x, armE.y, 5.2, 4.1)}" fill="var(--foreground)" />
          <path d="${E.limbPath(armE.x, armE.y, 114, 165, 4.0, 3.0)}" fill="var(--foreground)" />
          <circle cx="114" cy="166" r="3.4" fill="var(--foreground)" />
        </g>

        <!-- Active joints -->
        <circle cx="${hx}" cy="${hy}" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle cx="${kx}" cy="${ky}" r="4.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2.4" />
        <circle data-j-ankle cx="${kx}" cy="208" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 3000;
      const c = ctx.repCycle(tMs, {
        moveMs: 2000,
        holdMs,
        returnMs: 2000,
        restMs: 800,
        moveLabel: "1. Straighten Knee",
        holdLabel: "2. Hold Straight",
        returnLabel: "3. Lower Slowly",
        restLabel: "Relax"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      const hx = 84, hy = 159;
      const kx = 144, ky = 161;
      const L2 = 47; // Tibia (femur 60 / tibia 47 = 1.277)

      // Rotate tibia smoothly from 90° down to 2° horizontal (90° -> 178° extension)
      const shinDeg = ctx.lerp(90, 2, p);
      const shinRad = shinDeg * DEG;
      const ax = kx + L2 * Math.cos(shinRad);
      const ay = ky + L2 * Math.sin(shinRad);

      const extDeg = Math.round(180 - shinDeg);

      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 6.2, 4.2);

      // Subtle ankle dorsiflexion (toe-pull toward shin) near top of extension
      const footAngleRad = shinRad - (90 + ctx.lerp(0, 14, p)) * DEG;
      ctx.el.foot.setAttribute("d", footPath(ax, ay, footAngleRad, 0.96));

      setJoint(ctx.el.jAnkle, ax, ay);

      // Pulsing quad highlight along top of thigh
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.8, 7.6 + pulse * 1.5, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(0.10 + p * (0.76 + pulse * 0.14)));
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.68 + pulse * 0.28)));

      ctx.el.angleTxt.textContent = `${extDeg}°`;

      return {
        label: c.label,
        badge: holdBadge(c, `${extDeg}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 6. KNEE TERMINAL KNEE EXTENSION (TKE — Standing with Band Behind Knee)
  // =========================================================================
  E.register("knee_terminal_knee_extension", {
    markup(uid) {
      return `
        <!-- Floor -->
        <line x1="18" y1="222" x2="262" y2="222" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />

        <!-- Sturdy anchor post / doorframe on right -->
        <g opacity="0.62">
          <rect x="234" y="42" width="16" height="180" rx="3" fill="var(--muted-foreground)" fill-opacity="0.34" stroke="var(--muted-foreground)" stroke-width="1.6" />
          <line x1="234" y1="168" x2="250" y2="168" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" />
          <line x1="234" y1="176" x2="250" y2="176" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" />
        </g>

        <!-- Background unaffected leg (planted steadily behind, muted) -->
        <g opacity="0.28">
          <path data-bg-femur fill="var(--foreground)" />
          <path data-bg-tibia fill="var(--foreground)" />
          <path d="${footPath(100, 215, 0, 0.94)}" fill="var(--foreground)" />
        </g>

        <!-- Resistance band back strand (behind knee to anchor — High-Contrast Amber/Gold) -->
        <path data-band-top fill="none" stroke="var(--warning)" stroke-width="3.4" stroke-linecap="round" opacity="0.92" />
        <path data-band-bot fill="none" stroke="var(--warning)" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />

        <!-- Upright standing torso & head -->
        <g data-upper-body>
          <path data-neck fill="var(--foreground)" fill-opacity="0.88" />
          <circle data-head cx="117" cy="40" r="12.2" fill="var(--foreground)" fill-opacity="0.90" />
          <path data-nose fill="var(--foreground)" fill-opacity="0.90" />
          <path data-torso fill="var(--foreground)" fill-opacity="0.88" />
          <!-- Arm resting calmly on hip -->
          <path data-arm-u fill="var(--foreground)" fill-opacity="0.62" />
          <path data-arm-f fill="var(--foreground)" fill-opacity="0.62" />
        </g>

        <!-- Quad glow -->
        <ellipse data-quad-glow cx="128" cy="148" rx="14" ry="26" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Active affected leg -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path d="${footPath(128, 215, 0, 0.96)}" fill="var(--primary)" />

        <!-- Band loop cuff wrapping around back of knee -->
        <path data-band-cuff fill="none" stroke="var(--warning)" stroke-width="3.5" stroke-linecap="round" opacity="0.9" />

        <!-- Active joints -->
        <circle data-j-hip cx="118" cy="120" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="136" cy="172" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.4" />
        <circle cx="128" cy="215" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Backward pull arrow behind knee -->
          <g data-pull-arrow>
            <line x1="94" y1="173" x2="70" y2="173" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" />
            <path d="${arrowHead(68, 173, 180, 6)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <text x="184" y="152" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Band behind knee</text>
          <text data-angle-txt x="72" y="158" text-anchor="middle" fill="var(--primary)" font-size="13" font-weight="700">148°</text>
          <text x="132" y="240" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Push knee back to straight</text>
        </g>
      `;
    },

    init(ctx) {
      ctx.el = {
        bgFemur: ctx.$("[data-bg-femur]"),
        bgTibia: ctx.$("[data-bg-tibia]"),
        bandTop: ctx.$("[data-band-top]"),
        bandBot: ctx.$("[data-band-bot]"),
        bandCuff: ctx.$("[data-band-cuff]"),
        neck: ctx.$("[data-neck]"),
        head: ctx.$("[data-head]"),
        nose: ctx.$("[data-nose]"),
        torso: ctx.$("[data-torso]"),
        armU: ctx.$("[data-arm-u]"),
        armF: ctx.$("[data-arm-f]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        pullArrow: ctx.$("[data-pull-arrow]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 3000;
      const c = ctx.repCycle(tMs, {
        moveMs: 1800,
        holdMs,
        returnMs: 1800,
        restMs: 800,
        moveLabel: "1. Push Knee Straight",
        holdLabel: "2. Hold Full Lockout",
        returnLabel: "3. Bend Forward Slowly",
        restLabel: "Soft Knee"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      const L1 = 54, L2 = 43; // Femur/tibia ratio = 1.256
      const ax = 128, ay = 215;

      // Hip rises ~4.5px smoothly as active knee straightens against band
      const hx = ctx.lerp(119, 118, p);
      const hy = ctx.lerp(123.6, 118.6, p);

      // Exact 2-bone IK from hip to planted active ankle
      let kx, ky;
      if (p > 0.96) {
        const kRaw = ctx.solve2BoneIK(hx, hy, ax, ay, L1, L2, "right");
        const blend = (p - 0.96) / 0.04;
        const straightX = hx + (ax - hx) * (L1 / (L1 + L2));
        const straightY = hy + (ay - hy) * (L1 / (L1 + L2));
        kx = ctx.lerp(kRaw.x, straightX, blend);
        ky = ctx.lerp(kRaw.y, straightY, blend);
      } else {
        const k = ctx.solve2BoneIK(hx, hy, ax, ay, L1, L2, "right");
        kx = k.x;
        ky = k.y;
      }

      // Background planted leg (IK keeps foot glued to floor)
      const bgK = ctx.solve2BoneIK(hx - 4, hy, 100, 215, L1, L2, "right");
      ctx.setLimb(ctx.el.bgFemur, hx - 4, hy, bgK.x, bgK.y, 8.6, 6.0);
      ctx.setLimb(ctx.el.bgTibia, bgK.x, bgK.y, 100, 215, 5.6, 3.8);

      // Upright torso & head
      const sx = hx - 2, sy = hy - 58;
      const headX = sx + 2, headY = sy - 20;
      ctx.setLimb(ctx.el.torso, sx, sy, hx, hy, 10.2, 9.4);
      ctx.setLimb(ctx.el.neck, sx, sy, headX - 1, headY + 6, 4.6, 5.0);
      setJoint(ctx.el.head, headX, headY);
      ctx.el.nose.setAttribute("d", `M ${f1(headX + 11.4)} ${f1(headY - 2)} Q ${f1(headX + 14.4)} ${f1(headY + 0.5)} ${f1(headX + 11.4)} ${f1(headY + 3)}`);

      // Arm hand-on-hip (humerus 38, forearm 30)
      const el = ctx.solve2BoneIK(sx, sy + 5, hx + 2, hy - 4, 38, 30, "left");
      ctx.setLimb(ctx.el.armU, sx, sy + 5, el.x, el.y, 5.0, 4.0);
      ctx.setLimb(ctx.el.armF, el.x, el.y, hx + 2, hy - 4, 3.9, 2.9);

      // Active leg
      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 8.8, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 5.8, 4.0);

      // Resistance band stretches visibly from post (236, 172) to behind knee (kx - 6, ky)
      const cuffX = kx - 6.2;
      const cuffY = ky;
      ctx.el.bandTop.setAttribute("d", bandPath(cuffX, cuffY - 3, 236, 168, 0.35 + p * 0.65));
      ctx.el.bandBot.setAttribute("d", bandPath(cuffX, cuffY + 3, 236, 176, 0.35 + p * 0.65));
      ctx.el.bandCuff.setAttribute("d", `M ${f1(cuffX + 4)} ${f1(cuffY - 5)} Q ${f1(cuffX - 2.5)} ${f1(cuffY)} ${f1(cuffX + 4)} ${f1(cuffY + 5)}`);

      // Compute exact knee internal angle (148° -> 180°)
      const v1x = hx - kx, v1y = hy - ky;
      const v2x = ax - kx, v2y = ay - ky;
      const dot = (v1x * v2x + v1y * v2y) / ((Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1);
      const kneeDeg = Math.min(180, Math.round(Math.acos(Math.max(-1, Math.min(1, dot))) / DEG));

      // Strong anterior quad activation highlight (+x side = +1 normal)
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.4, 7.2 + pulse * 1.5, 0.14, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(0.10 + p * (0.76 + pulse * 0.14)));
      ctx.el.quadGlow.setAttribute("cx", f1((hx + kx) * 0.5 + 6));
      ctx.el.quadGlow.setAttribute("cy", f1((hy + ky) * 0.5));
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.65 + pulse * 0.25)));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);

      ctx.el.pullArrow.setAttribute("opacity", f1(0.35 + p * 0.65));
      ctx.el.angleTxt.textContent = `${kneeDeg}°`;

      return {
        label: c.label,
        badge: holdBadge(c, `${kneeDeg}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 7. KNEE MINI SQUATS (Standing Holding Chair Back — Exact Ankle->Knee->Hip)
  // =========================================================================
  E.register("knee_mini_squats", {
    markup(uid) {
      return `
        <!-- Floor -->
        <line x1="18" y1="222" x2="262" y2="222" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />

        <!-- Sturdy support chair on right (facing person for light fingertip balance) -->
        <g opacity="0.55">
          <rect x="162" y="108" width="7" height="114" rx="3.5" fill="var(--muted-foreground)" />
          <rect x="162" y="164" width="66" height="8" rx="3.5" fill="var(--muted-foreground)" />
          <rect x="220" y="170" width="7" height="52" rx="3" fill="var(--muted-foreground)" />
          <line x1="168" y1="194" x2="222" y2="194" stroke="var(--muted-foreground)" stroke-width="3" stroke-linecap="round" />
        </g>

        <!-- Background leg (bilateral sync, muted) -->
        <g opacity="0.28">
          <path data-bg-femur fill="var(--foreground)" />
          <path data-bg-tibia fill="var(--foreground)" />
          <path d="${footPath(120, 215, 0, 0.94)}" fill="var(--foreground)" />
        </g>

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Vertical toe-alignment safety guide (knees stay behind toes!) -->
          <line x1="135" y1="142" x2="135" y2="222" stroke="var(--success)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72" />
          <text x="198" y="140" text-anchor="middle" fill="var(--success)" font-size="12" font-weight="600">Knees behind toes</text>

          <!-- Hip hinge guide arrow behind hips -->
          <path data-hinge-arc d="M 96 112 Q 80 120 78 134" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="3 3" opacity="0.75" />
          <path data-hinge-arrow d="${arrowHead(78, 136, 98, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.82" />
          <text x="54" y="114" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Hips back</text>

          <text data-angle-txt x="54" y="156" text-anchor="middle" fill="var(--primary)" font-size="13" font-weight="700">0°</text>
          <text x="132" y="240" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Shallow 45° bend • Heels flat</text>
        </g>

        <!-- Quad & glute glow -->
        <ellipse data-quad-glow cx="118" cy="150" rx="14" ry="26" fill="url(#${uid}-glow)" opacity="0" />
        <circle data-glute-glow cx="96" cy="130" r="14" fill="url(#${uid}-success-glow)" opacity="0" />

        <!-- Torso & head -->
        <path data-neck fill="var(--foreground)" fill-opacity="0.88" />
        <circle data-head cx="118" cy="40" r="12.2" fill="var(--foreground)" fill-opacity="0.90" />
        <path data-nose fill="var(--foreground)" fill-opacity="0.90" />
        <path data-torso fill="var(--foreground)" fill-opacity="0.88" />

        <!-- Active bilateral front leg -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path d="${footPath(116, 215, 0, 0.96)}" fill="var(--primary)" />

        <!-- Arm lightly holding chair back -->
        <path data-arm-u fill="var(--foreground)" fill-opacity="0.72" />
        <path data-arm-f fill="var(--foreground)" fill-opacity="0.72" />
        <circle cx="164" cy="109" r="3.4" fill="var(--foreground)" fill-opacity="0.8" />

        <!-- Active joints -->
        <circle data-j-hip cx="115" cy="118" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="117" cy="172" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.4" />
        <circle cx="116" cy="215" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        bgFemur: ctx.$("[data-bg-femur]"),
        bgTibia: ctx.$("[data-bg-tibia]"),
        neck: ctx.$("[data-neck]"),
        head: ctx.$("[data-head]"),
        nose: ctx.$("[data-nose]"),
        torso: ctx.$("[data-torso]"),
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        armU: ctx.$("[data-arm-u]"),
        armF: ctx.$("[data-arm-f]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        gluteGlow: ctx.$("[data-glute-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 2500;
      const c = ctx.repCycle(tMs, {
        moveMs: 2000,
        holdMs,
        returnMs: 2000,
        restMs: 800,
        moveLabel: "1. Sit Hips Back",
        holdLabel: "2. Hold Mini Squat",
        returnLabel: "3. Stand Up Tall",
        restLabel: "Standing Tall"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.006) : 0;

      // Exact upward forward-kinematics from planted ankle -> knee -> hip -> shoulder -> head
      const ax = 116, ay = 215;
      const L1 = 54, L2 = 43; // Femur/tibia ratio = 1.256

      const shinTiltDeg = ctx.lerp(2, 14, p);    // stays cleanly behind toe line (x=135)
      const thighBackDeg = ctx.lerp(2, 31, p);   // safe 45° mini-squat bend
      const shinRad = shinTiltDeg * DEG;
      const thighRad = thighBackDeg * DEG;

      const kx = ax + L2 * Math.sin(shinRad);
      const ky = ay - L2 * Math.cos(shinRad);

      const hx = kx - L1 * Math.sin(thighRad);
      const hy = ky - L1 * Math.cos(thighRad);

      // Torso maintains neutral spine with gentle counter-lean
      const torsoLeanRad = ctx.lerp(2, 15, p) * DEG;
      const sx = hx + 58 * Math.sin(torsoLeanRad);
      const sy = hy - 58 * Math.cos(torsoLeanRad);
      const headX = sx + 3;
      const headY = sy - 19;

      // Background bilateral leg (+4px offset)
      ctx.setLimb(ctx.el.bgFemur, hx + 4, hy, kx + 4, ky, 8.6, 6.0);
      ctx.setLimb(ctx.el.bgTibia, kx + 4, ky, ax + 4, ay, 5.6, 3.8);

      // Torso & head
      ctx.setLimb(ctx.el.torso, sx, sy, hx, hy, 10.2, 9.6);
      ctx.setLimb(ctx.el.neck, sx, sy, headX - 1, headY + 6, 4.6, 5.0);
      setJoint(ctx.el.head, headX, headY);
      ctx.el.nose.setAttribute("d", `M ${f1(headX + 11.4)} ${f1(headY - 2)} Q ${f1(headX + 14.4)} ${f1(headY + 0.5)} ${f1(headX + 11.4)} ${f1(headY + 3)}`);

      // Active leg
      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 8.8, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 5.8, 4.0);

      // Arm stays lightly anchored on chair back top (164, 109) via exact 2-bone IK (humerus 38, forearm 30)
      const handX = 164, handY = 109;
      const elbow = ctx.solve2BoneIK(sx + 2, sy + 5, handX, handY, 38, 30, "down");
      ctx.setLimb(ctx.el.armU, sx + 2, sy + 5, elbow.x, elbow.y, 5.0, 4.0);
      ctx.setLimb(ctx.el.armF, elbow.x, elbow.y, handX, handY, 3.9, 3.0);

      // Quad & glute highlight during squat
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, kx, ky, +1, 4.4, 7.2 + pulse * 1.4, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(p * (0.82 + pulse * 0.18)));

      ctx.el.quadGlow.setAttribute("cx", f1((hx + kx) * 0.5 + 5));
      ctx.el.quadGlow.setAttribute("cy", f1((hy + ky) * 0.5));
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.65 + pulse * 0.25)));

      ctx.el.gluteGlow.setAttribute("cx", f1(hx - 6));
      ctx.el.gluteGlow.setAttribute("cy", f1(hy + 4));
      ctx.el.gluteGlow.setAttribute("opacity", f1(p * (0.55 + pulse * 0.25)));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);

      const bendDeg = Math.round(shinTiltDeg + thighBackDeg - 4);
      ctx.el.angleTxt.textContent = `${Math.max(0, bendDeg)}°`;

      return {
        label: c.label,
        badge: holdBadge(c, `${Math.max(0, bendDeg)}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 8. KNEE WALL SITS (Back Flat Against Wall — Partial Clinical Wall Sit)
  // =========================================================================
  E.register("knee_wall_sits", {
    markup(uid) {
      return `
        <!-- Smooth vertical wall on left & floor -->
        <g opacity="0.58">
          <rect x="20" y="20" width="34" height="202" rx="2" fill="var(--muted-foreground)" fill-opacity="0.24" />
          <line x1="54" y1="20" x2="54" y2="222" stroke="var(--muted-foreground)" stroke-width="2.4" stroke-linecap="round" />
          <line x1="20" y1="222" x2="262" y2="222" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        </g>

        <!-- Background leg (bilateral sync, muted) -->
        <g opacity="0.28">
          <path data-bg-femur fill="var(--foreground)" />
          <path data-bg-tibia fill="var(--foreground)" />
          <path d="${footPath(117, 215, 0, 0.94)}" fill="var(--foreground)" />
        </g>

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Wall slide vertical guide -->
          <line x1="36" y1="84" x2="36" y2="152" stroke="var(--primary)" stroke-width="2" stroke-dasharray="3 3" opacity="0.7" />
          <path data-slide-arrow d="${arrowHead(36, 154, 90, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

          <!-- Knee-over-ankle vertical alignment line -->
          <line x1="112" y1="164" x2="112" y2="222" stroke="var(--success)" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72" />
          <text x="192" y="180" text-anchor="middle" fill="var(--success)" font-size="12" font-weight="600">Knee over ankle</text>

          <text data-hold-txt x="192" y="88" text-anchor="middle" fill="var(--primary)" font-size="14" font-weight="700">Partial Wall Sit</text>
          <text data-angle-txt x="192" y="108" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Safe 58° depth</text>
          <text x="148" y="240" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Keep back flat against wall</text>
        </g>

        <!-- Quad glow -->
        <ellipse data-quad-glow cx="92" cy="154" rx="24" ry="14" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Torso & head sliding flat along wall -->
        <path data-neck fill="var(--foreground)" fill-opacity="0.88" />
        <circle data-head cx="68" cy="52" r="12.2" fill="var(--foreground)" fill-opacity="0.90" />
        <path data-nose fill="var(--foreground)" fill-opacity="0.90" />
        <path data-torso fill="var(--foreground)" fill-opacity="0.88" />

        <!-- Active legs -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path d="${footPath(112, 215, 0, 0.96)}" fill="var(--primary)" />

        <!-- Relaxed arm resting lightly along wall -->
        <path data-arm-u fill="var(--foreground)" fill-opacity="0.62" />
        <path data-arm-f fill="var(--foreground)" fill-opacity="0.62" />

        <!-- Active joints -->
        <circle data-j-hip cx="65" cy="132" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="94" cy="176" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.4" />
        <circle cx="112" cy="215" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        bgFemur: ctx.$("[data-bg-femur]"),
        bgTibia: ctx.$("[data-bg-tibia]"),
        neck: ctx.$("[data-neck]"),
        head: ctx.$("[data-head]"),
        nose: ctx.$("[data-nose]"),
        torso: ctx.$("[data-torso]"),
        armU: ctx.$("[data-arm-u]"),
        armF: ctx.$("[data-arm-f]"),
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        slideArrow: ctx.$("[data-slide-arrow]"),
        holdTxt: ctx.$("[data-hold-txt]"),
        angleTxt: ctx.$("[data-angle-txt]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 5000;
      const c = ctx.repCycle(tMs, {
        moveMs: 1800,
        holdMs,
        returnMs: 1800,
        restMs: 900,
        moveLabel: "1. Slide Down Wall",
        holdLabel: "2. Hold Wall Sit",
        returnLabel: "3. Slide Back Up",
        restLabel: "Rest Standing"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.0055) : 0;

      const L1 = 54, L2 = 43; // Femur/tibia ratio = 1.256
      const hx = 65;          // Back flush against wall at x=54
      const hy = ctx.lerp(131, 145, p); // Smooth partial rehab wall sit (~58° knee bend, thighs safely above parallel!)
      const ax = 112, ay = 215;

      const k = ctx.solve2BoneIK(hx, hy, ax, ay, L1, L2, "right");
      const bgK = ctx.solve2BoneIK(hx + 3, hy, ax + 5, ay, L1, L2, "right");

      // Torso & head slide vertically flat against wall
      const sx = 65, sy = hy - 58;
      const headX = 67, headY = sy - 20;
      ctx.setLimb(ctx.el.torso, sx, sy, hx, hy, 10.2, 9.5);
      ctx.setLimb(ctx.el.neck, sx, sy, headX - 1, headY + 6, 4.6, 5.0);
      setJoint(ctx.el.head, headX, headY);
      ctx.el.nose.setAttribute("d", `M ${f1(headX + 11.4)} ${f1(headY - 2)} Q ${f1(headX + 14.4)} ${f1(headY + 0.5)} ${f1(headX + 11.4)} ${f1(headY + 3)}`);

      // Arms relaxed gently along sides against wall (humerus 38, forearm 30)
      ctx.setLimb(ctx.el.armU, sx + 2, sy + 6, sx + 4, sy + 44, 5.0, 4.0);
      ctx.setLimb(ctx.el.armF, sx + 4, sy + 44, sx + 2, sy + 74, 3.9, 2.9);

      // Background & active legs
      ctx.setLimb(ctx.el.bgFemur, hx + 3, hy, bgK.x, bgK.y, 8.6, 6.0);
      ctx.setLimb(ctx.el.bgTibia, bgK.x, bgK.y, ax + 5, ay, 5.6, 3.8);

      ctx.setLimb(ctx.el.femur, hx, hy, k.x, k.y, 8.8, 6.2);
      ctx.setLimb(ctx.el.tibia, k.x, k.y, ax, ay, 5.8, 4.0);

      // Continuous glowing quad activation along front/top of thigh
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, k.x, k.y, +1, 4.5, 7.6 + pulse * 1.6, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(0.14 + p * (0.72 + pulse * 0.14)));

      const qx = (hx + k.x) * 0.5 + 4;
      const qy = (hy + k.y) * 0.5 - 6;
      const thighDeg = Math.atan2(k.y - hy, k.x - hx) / DEG;
      ctx.el.quadGlow.setAttribute("cx", f1(qx));
      ctx.el.quadGlow.setAttribute("cy", f1(qy));
      ctx.el.quadGlow.setAttribute("transform", `rotate(${f1(thighDeg)} ${f1(qx)} ${f1(qy)})`);
      ctx.el.quadGlow.setAttribute("opacity", f1(p * (0.68 + pulse * 0.28)));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, k.x, k.y);

      // Slide arrow flips cleanly on return
      if (c.phase === "return") {
        ctx.el.slideArrow.setAttribute("d", arrowHead(36, 82, -90, 5.5));
      } else {
        ctx.el.slideArrow.setAttribute("d", arrowHead(36, 154, 90, 5.5));
      }

      // Compute exact knee flexion angle
      const v1x = hx - k.x, v1y = hy - k.y;
      const v2x = ax - k.x, v2y = ay - k.y;
      const dot = (v1x * v2x + v1y * v2y) / ((Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1);
      const flexDeg = Math.max(0, Math.round(180 - Math.acos(Math.max(-1, Math.min(1, dot))) / DEG));

      if (c.phase === "hold" && c.holdRemainingSec > 0) {
        ctx.el.holdTxt.textContent = `Hold ${c.holdRemainingSec}s`;
      } else if (c.phase === "move") {
        ctx.el.holdTxt.textContent = "Slide Down";
      } else if (c.phase === "return") {
        ctx.el.holdTxt.textContent = "Slide Up";
      } else {
        ctx.el.holdTxt.textContent = "Ready";
      }
      ctx.el.angleTxt.textContent = `${flexDeg}° knee bend`;

      return {
        label: c.label,
        badge: holdBadge(c, `${flexDeg}°`),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 9. KNEE STEP-UPS (Forward Step-Ups Onto Low 6-Inch Rehab Step Box)
  // =========================================================================
  E.register("knee_step_ups", {
    markup(uid) {
      return `
        <!-- Floor -->
        <line x1="18" y1="228" x2="262" y2="228" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />

        <!-- Low 6-inch clinical exercise step box on right -->
        <g>
          <rect x="144" y="204" width="90" height="24" rx="4" fill="var(--muted-foreground)" fill-opacity="0.28" stroke="var(--muted-foreground)" stroke-opacity="0.65" stroke-width="1.6" />
          <rect x="146" y="204" width="86" height="4.5" rx="2" fill="var(--muted-foreground)" fill-opacity="0.52" />
        </g>

        <!-- Background trailing leg (lifts off floor as body drives up) -->
        <g opacity="0.32">
          <path data-bg-femur fill="var(--foreground)" />
          <path data-bg-tibia fill="var(--foreground)" />
          <path data-bg-foot fill="var(--foreground)" />
        </g>

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Upward drive path arrow -->
          <path data-drive-arc d="M 102 128 Q 114 96 142 84" fill="none" stroke="var(--primary)" stroke-width="2" stroke-dasharray="4 3" opacity="0.72" />
          <path data-drive-arrow d="${arrowHead(144, 83, -22, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

          <text data-cue-txt x="78" y="72" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Drive through</text>
          <text data-cue-sub x="78" y="88" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">front leg</text>
          <text x="140" y="241" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Keep front foot planted on step</text>
        </g>

        <!-- Quad & glute activation glows -->
        <ellipse data-quad-glow cx="156" cy="148" rx="14" ry="24" fill="url(#${uid}-glow)" opacity="0" />
        <circle data-glute-glow cx="132" cy="138" r="14" fill="url(#${uid}-success-glow)" opacity="0" />

        <!-- Torso & head -->
        <path data-neck fill="var(--foreground)" fill-opacity="0.88" />
        <circle data-head cx="144" cy="68" r="11.5" fill="var(--foreground)" fill-opacity="0.90" />
        <path data-nose fill="var(--foreground)" fill-opacity="0.90" />
        <path data-torso fill="var(--foreground)" fill-opacity="0.88" />

        <!-- Active stepping leg (foot glued squarely on top of step box!) -->
        <path data-femur fill="var(--primary)" />
        <path data-quad-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-tibia fill="var(--primary)" />
        <path d="${footPath(174, 197.5, 0, 0.94)}" fill="var(--primary)" />

        <!-- Natural balance arm -->
        <path data-arm-u fill="var(--foreground)" fill-opacity="0.68" />
        <path data-arm-f fill="var(--foreground)" fill-opacity="0.68" />

        <!-- Active joints -->
        <circle data-j-hip cx="132" cy="138" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="174" cy="160" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle cx="174" cy="197.5" r="3.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        bgFemur: ctx.$("[data-bg-femur]"),
        bgTibia: ctx.$("[data-bg-tibia]"),
        bgFoot: ctx.$("[data-bg-foot]"),
        neck: ctx.$("[data-neck]"),
        head: ctx.$("[data-head]"),
        nose: ctx.$("[data-nose]"),
        torso: ctx.$("[data-torso]"),
        armU: ctx.$("[data-arm-u]"),
        armF: ctx.$("[data-arm-f]"),
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        quadGlow: ctx.$("[data-quad-glow]"),
        gluteGlow: ctx.$("[data-glute-glow]"),
        quadMuscle: ctx.$("[data-quad-muscle]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        driveArrow: ctx.$("[data-drive-arrow]"),
        cueTxt: ctx.$("[data-cue-txt]"),
        cueSub: ctx.$("[data-cue-sub]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs > 0) ? opts.holdMs : 1100;
      const c = ctx.repCycle(tMs, {
        moveMs: 1800,
        holdMs,
        returnMs: 2200,
        restMs: 800,
        moveLabel: "1. Drive Up Over Knee",
        holdLabel: "2. Balance Tall",
        returnLabel: "3. Lower Back Slowly",
        restLabel: "Ready"
      });

      const p = c.p;
      const L1 = 48, L2 = 38; // Femur/tibia ratio = 1.263
      const actAx = 174, actAy = 197.5; // Glued firmly on top of step box

      // Smooth athletic forward-then-upward hip drive
      const hx = ctx.lerp(132, 170, Math.pow(p, 0.78));
      const hy = ctx.lerp(137.5, 112.2, p);

      // Exact 2-bone IK for active leg (foot NEVER moves off step box!)
      let actK;
      if (p > 0.96) {
        const kRaw = ctx.solve2BoneIK(hx, hy, actAx, actAy, L1, L2, "right");
        const blend = (p - 0.96) / 0.04;
        const straightX = hx + (actAx - hx) * (L1 / (L1 + L2));
        const straightY = hy + (actAy - hy) * (L1 / (L1 + L2));
        actK = { x: ctx.lerp(kRaw.x, straightX, blend), y: ctx.lerp(kRaw.y, straightY, blend) };
      } else {
        actK = ctx.solve2BoneIK(hx, hy, actAx, actAy, L1, L2, "right");
      }

      // Trailing rear leg lifts smoothly off floor as body rises onto step
      const trailP = Math.max(0, Math.min(1, (p - 0.14) / 0.86));
      const rearAx = ctx.lerp(126, 165, trailP);
      const rearAy = ctx.lerp(221, 197.5, ctx.ease(trailP));
      const rearK = ctx.solve2BoneIK(hx - 2, hy, rearAx, rearAy, L1, L2, "right");

      ctx.setLimb(ctx.el.bgFemur, hx - 2, hy, rearK.x, rearK.y, 8.0, 5.6);
      ctx.setLimb(ctx.el.bgTibia, rearK.x, rearK.y, rearAx, rearAy, 5.4, 3.6);
      // Trailing foot angles softly as toes leave floor
      const rearFootRad = Math.sin(trailP * Math.PI) * 18 * DEG;
      ctx.el.bgFoot.setAttribute("d", footPath(rearAx, rearAy, rearFootRad, 0.90));

      // Torso leans forward slightly on initial drive, stands tall on top of step
      const leanRad = ctx.lerp(14, 2, p) * DEG;
      const sx = hx + 50 * Math.sin(leanRad);
      const sy = hy - 50 * Math.cos(leanRad);
      const headX = sx + 2.5;
      const headY = sy - 18;

      ctx.setLimb(ctx.el.torso, sx, sy, hx, hy, 9.6, 9.0);
      ctx.setLimb(ctx.el.neck, sx, sy, headX - 1, headY + 5.5, 4.4, 4.8);
      setJoint(ctx.el.head, headX, headY);
      ctx.el.nose.setAttribute("d", `M ${f1(headX + 10.8)} ${f1(headY - 2)} Q ${f1(headX + 13.6)} ${f1(headY + 0.5)} ${f1(headX + 10.8)} ${f1(headY + 3)}`);

      // Natural balance arm (humerus 34, forearm 27, ratio 1.259)
      const armSwing = ctx.lerp(18, -6, p) * DEG;
      const elX = sx - 34 * Math.sin(armSwing);
      const elY = sy + 4 + 34 * Math.cos(armSwing);
      const handX = elX + 27 * Math.sin(ctx.lerp(52, 22, p) * DEG);
      const handY = elY + 27 * Math.cos(ctx.lerp(52, 22, p) * DEG);
      ctx.setLimb(ctx.el.armU, sx, sy + 4, elX, elY, 4.6, 3.7);
      ctx.setLimb(ctx.el.armF, elX, elY, handX, handY, 3.6, 2.7);

      // Active front leg
      ctx.setLimb(ctx.el.femur, hx, hy, actK.x, actK.y, 8.4, 5.9);
      ctx.setLimb(ctx.el.tibia, actK.x, actK.y, actAx, actAy, 5.6, 3.8);

      // Quad & glute work hardest during push-up and eccentric lower
      const effort = c.phase === "rest" ? 0.12 : (c.phase === "hold" ? 0.55 : 0.45 + 0.55 * Math.sin(p * Math.PI));
      ctx.el.quadMuscle.setAttribute("d", muscleHighlightPath(hx, hy, actK.x, actK.y, +1, 4.2, 6.8, 0.12, 0.88));
      ctx.el.quadMuscle.setAttribute("opacity", f1(effort * 0.92));

      ctx.el.quadGlow.setAttribute("cx", f1((hx + actK.x) * 0.5 + 5));
      ctx.el.quadGlow.setAttribute("cy", f1((hy + actK.y) * 0.5));
      ctx.el.quadGlow.setAttribute("opacity", f1(effort * 0.65));

      ctx.el.gluteGlow.setAttribute("cx", f1(hx - 6));
      ctx.el.gluteGlow.setAttribute("cy", f1(hy + 4));
      ctx.el.gluteGlow.setAttribute("opacity", f1(effort * 0.55));

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, actK.x, actK.y);

      // Dynamic guide cues for concentric drive vs eccentric lower
      if (c.phase === "return") {
        ctx.el.driveArrow.setAttribute("d", arrowHead(101, 130, 118, 5.5));
        ctx.el.cueTxt.textContent = "Control";
        ctx.el.cueSub.textContent = "step down";
      } else {
        ctx.el.driveArrow.setAttribute("d", arrowHead(144, 83, -22, 5.5));
        ctx.el.cueTxt.textContent = "Drive through";
        ctx.el.cueSub.textContent = "front leg";
      }

      return {
        label: c.label,
        badge: c.phase === "hold" ? "Tall" : (c.phase === "move" ? "Step Up" : (c.phase === "return" ? "Slow Down" : "Ready")),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });

  // =========================================================================
  // 10. KNEE STANDING CALF RAISES (Double-Leg Heel Raises Holding Chair Back)
  // =========================================================================
  E.register("knee_standing_calf_raises", {
    markup(uid) {
      return `
        <!-- Floor -->
        <line x1="18" y1="226" x2="262" y2="226" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />

        <!-- Sturdy support chair on right for fingertip balance -->
        <g opacity="0.56">
          <rect x="176" y="112" width="7" height="114" rx="3.5" fill="var(--muted-foreground)" />
          <rect x="176" y="168" width="62" height="8" rx="3.5" fill="var(--muted-foreground)" />
          <rect x="230" y="174" width="7" height="52" rx="3" fill="var(--muted-foreground)" />
          <line x1="182" y1="198" x2="232" y2="198" stroke="var(--muted-foreground)" stroke-width="3" stroke-linecap="round" />
        </g>

        <!-- Background leg (bilateral heel raise in sync, muted) -->
        <g opacity="0.30">
          <path data-bg-femur fill="var(--foreground)" />
          <path data-bg-tibia fill="var(--foreground)" />
          <path data-bg-foot fill="var(--foreground)" />
        </g>

        <!-- Clinical motion guides -->
        <g data-guides>
          <!-- Vertical heel-lift arrow behind heel -->
          <line x1="88" y1="224" x2="88" y2="198" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" />
          <path data-lift-arrow d="${arrowHead(88, 196, -90, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

          <!-- Heel clearance reference tick -->
          <line data-heel-line x1="94" y1="226" x2="112" y2="226" stroke="var(--success)" stroke-width="1.6" stroke-dasharray="3 2" opacity="0" />

          <text x="58" y="182" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Squeeze</text>
          <text x="58" y="197" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">calves</text>
          <text x="136" y="242" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="500">Rise onto balls of both feet</text>
        </g>

        <!-- Bright calf / gastrocnemius glow -->
        <ellipse data-calf-glow cx="110" cy="192" rx="13" ry="22" fill="url(#${uid}-glow)" opacity="0" />

        <!-- Upright torso & head (rising vertically with heels) -->
        <path data-neck fill="var(--foreground)" fill-opacity="0.88" />
        <circle data-head cx="118" cy="44" r="12.2" fill="var(--foreground)" fill-opacity="0.90" />
        <path data-nose fill="var(--foreground)" fill-opacity="0.90" />
        <path data-torso fill="var(--foreground)" fill-opacity="0.88" />

        <!-- Active working leg (femur > tibia, prominent calf highlight on back of shin) -->
        <path data-femur fill="var(--primary)" />
        <path data-tibia fill="var(--primary)" />
        <path data-calf-muscle fill="url(#${uid}-muscle)" opacity="0" />
        <path data-foot fill="var(--primary)" />

        <!-- Balance arm resting lightly on chair back -->
        <path data-arm-u fill="var(--foreground)" fill-opacity="0.72" />
        <path data-arm-f fill="var(--foreground)" fill-opacity="0.72" />
        <circle cx="178" cy="113" r="3.4" fill="var(--foreground)" fill-opacity="0.82" />

        <!-- Active joints -->
        <circle data-j-hip cx="116" cy="122" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle data-j-knee cx="117" cy="176" r="4.2" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle data-j-ankle cx="116" cy="219" r="4.2" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
      `;
    },

    init(ctx) {
      ctx.el = {
        bgFemur: ctx.$("[data-bg-femur]"),
        bgTibia: ctx.$("[data-bg-tibia]"),
        bgFoot: ctx.$("[data-bg-foot]"),
        neck: ctx.$("[data-neck]"),
        head: ctx.$("[data-head]"),
        nose: ctx.$("[data-nose]"),
        torso: ctx.$("[data-torso]"),
        armU: ctx.$("[data-arm-u]"),
        armF: ctx.$("[data-arm-f]"),
        femur: ctx.$("[data-femur]"),
        tibia: ctx.$("[data-tibia]"),
        foot: ctx.$("[data-foot]"),
        calfGlow: ctx.$("[data-calf-glow]"),
        calfMuscle: ctx.$("[data-calf-muscle]"),
        jHip: ctx.$("[data-j-hip]"),
        jKnee: ctx.$("[data-j-knee]"),
        jAnkle: ctx.$("[data-j-ankle]"),
        liftArrow: ctx.$("[data-lift-arrow]"),
        heelLine: ctx.$("[data-heel-line]")
      };
    },

    update(ctx, tMs, opts) {
      const holdMs = (opts && opts.holdMs != null) ? opts.holdMs : 2500;
      const c = ctx.repCycle(tMs, {
        moveMs: 1600,
        holdMs,
        returnMs: 1800,
        restMs: 800,
        moveLabel: "1. Lift Heels High",
        holdLabel: "2. Hold at Top",
        returnLabel: "3. Lower Heels Slowly",
        restLabel: "Heels Flat"
      });

      const p = c.p;
      const pulse = c.phase === "hold" ? 0.5 + 0.5 * Math.sin(tMs * 0.0065) : 0;

      const L1 = 54, L2 = 43; // Femur/tibia ratio = 1.256
      const floorY = 226;

      // Exact plantarflexion around planted ball-of-foot (132, 226)
      const ballX = 132, ballY = floorY;
      const liftDeg = ctx.lerp(0, 44, p);
      const liftRad = liftDeg * DEG;

      // Ankle vector relative to ball-of-foot at rest: (-16, -7)
      const relAx = -16, relAy = -7;
      const cosL = Math.cos(liftRad), sinL = Math.sin(liftRad);
      const ax = ballX + (relAx * cosL - relAy * sinL);
      const ay = ballY + (relAx * sinL + relAy * cosL) - 2.5 * p; // Crisp ~14px total vertical rise!

      // Sculpted plantarflexed foot keeping ball & toes grounded on floorY while heel rises cleanly!
      const heelRelX = -23, heelRelY = 0;
      const heelX = ballX + (heelRelX * cosL - heelRelY * sinL);
      const heelY = ballY + (heelRelX * sinL + heelRelY * cosL) - 1.5 * p;
      const toeTipX = ballX + 8.5, toeTipY = floorY - 1.5;

      function buildCalfFoot(ox) {
        return (
          `M ${f1(ax + ox - 3.5)} ${f1(ay - 1.5)} ` +
          `Q ${f1(ballX + ox - 3)} ${f1(ay + 5)} ${f1(toeTipX + ox)} ${f1(toeTipY - 2.2)} ` +
          `Q ${f1(toeTipX + ox + 1.2)} ${f1(floorY)} ${f1(ballX + ox)} ${f1(floorY)} ` +
          `L ${f1(heelX + ox)} ${f1(heelY)} ` +
          `Q ${f1(heelX + ox - 3.5)} ${f1(heelY - 4)} ${f1(ax + ox - 3.5)} ${f1(ay - 1.5)} Z`
        );
      }

      // Straight knees rising vertically straight up above ankle
      const kx = ax + 1.0;
      const ky = ay - L2;
      const hx = kx - 1.0;
      const hy = ky - L1;
      const sx = hx + 1.0;
      const sy = hy - 58;
      const headX = sx + 2.0;
      const headY = sy - 19;

      // Background bilateral leg (+5px right)
      ctx.setLimb(ctx.el.bgFemur, hx + 5, hy, kx + 5, ky, 8.6, 6.0);
      ctx.setLimb(ctx.el.bgTibia, kx + 5, ky, ax + 5, ay, 5.6, 3.8);
      ctx.el.bgFoot.setAttribute("d", buildCalfFoot(5));

      // Torso & head
      ctx.setLimb(ctx.el.torso, sx, sy, hx, hy, 10.2, 9.5);
      ctx.setLimb(ctx.el.neck, sx, sy, headX - 1, headY + 6, 4.6, 5.0);
      setJoint(ctx.el.head, headX, headY);
      ctx.el.nose.setAttribute("d", `M ${f1(headX + 11.4)} ${f1(headY - 2)} Q ${f1(headX + 14.4)} ${f1(headY + 0.5)} ${f1(headX + 11.4)} ${f1(headY + 3)}`);

      // Active leg
      ctx.setLimb(ctx.el.femur, hx, hy, kx, ky, 8.8, 6.2);
      ctx.setLimb(ctx.el.tibia, kx, ky, ax, ay, 5.8, 4.0);
      ctx.el.foot.setAttribute("d", buildCalfFoot(0));

      // Bright posterior calf / gastrocnemius highlight (-1 side = posterior/back of shin!)
      ctx.el.calfMuscle.setAttribute("d", muscleHighlightPath(kx, ky, ax, ay, -1, 3.6, 7.6 + pulse * 1.6, 0.08, 0.72));
      ctx.el.calfMuscle.setAttribute("opacity", f1(0.12 + p * (0.78 + pulse * 0.14)));

      ctx.el.calfGlow.setAttribute("cx", f1((kx + ax) * 0.5 - 7));
      ctx.el.calfGlow.setAttribute("cy", f1(ky + L2 * 0.38));
      ctx.el.calfGlow.setAttribute("opacity", f1(p * (0.75 + pulse * 0.25)));

      // Arm stays lightly anchored on chair backrest top (178, 113) via exact 2-bone IK
      const elbow = ctx.solve2BoneIK(sx + 2, sy + 5, 178, 113, 38, 30, "down");
      ctx.setLimb(ctx.el.armU, sx + 2, sy + 5, elbow.x, elbow.y, 5.0, 4.0);
      ctx.setLimb(ctx.el.armF, elbow.x, elbow.y, 178, 113, 3.9, 3.0);

      setJoint(ctx.el.jHip, hx, hy);
      setJoint(ctx.el.jKnee, kx, ky);
      setJoint(ctx.el.jAnkle, ax, ay);

      // Heel clearance line tracks rising heel
      setLine(ctx.el.heelLine, 92, heelY, heelX - 2, heelY);
      ctx.el.heelLine.setAttribute("opacity", f1(p * 0.8));

      if (c.phase === "return") {
        ctx.el.liftArrow.setAttribute("d", arrowHead(88, 224, 90, 5.5));
      } else {
        ctx.el.liftArrow.setAttribute("d", arrowHead(88, 196, -90, 5.5));
      }

      return {
        label: c.label,
        badge: holdBadge(c, c.phase === "move" ? "Lift Up" : (c.phase === "return" ? "Lower" : "Flat")),
        dotType: c.dotType,
        cyclePct: c.cyclePct
      };
    }
  });
})();
