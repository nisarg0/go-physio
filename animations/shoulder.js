/**
 * Go Physio — Frozen Shoulder Clinical Animations (10 Exercises)
 * Unified vertical mobile portrait canvas (viewBox 0 0 280 250)
 * Anatomically proportional tapered limbs, 2-bone IK, semantic CSS variables only.
 */

(function () {
  const E = window.GoPhysioEngine;
  if (!E) return;

  // --- Shared SVG Geometry Helpers ---
  function setPos(el, x, y) {
    if (!el) return;
    el.setAttribute("cx", x.toFixed(1));
    el.setAttribute("cy", y.toFixed(1));
  }

  function setLine(el, x1, y1, x2, y2) {
    if (!el) return;
    el.setAttribute("x1", x1.toFixed(1));
    el.setAttribute("y1", y1.toFixed(1));
    el.setAttribute("x2", x2.toFixed(1));
    el.setAttribute("y2", y2.toFixed(1));
  }

  function setOpacity(el, val) {
    if (!el) return;
    el.setAttribute("opacity", Math.max(0, Math.min(1, val)).toFixed(2));
  }

  // Sleek anatomical foot silhouette grounded at ankle (ax, ay), pointing dir (+1 right, -1 left)
  function footPath(ax, ay, dir) {
    const d = dir >= 0 ? 1 : -1;
    const heelX = ax - d * 5;
    const toeX = ax + d * 15;
    const soleY = ay + 6;
    const topY = ay - 1;
    return (
      `M ${heelX.toFixed(1)} ${soleY.toFixed(1)} ` +
      `L ${toeX.toFixed(1)} ${soleY.toFixed(1)} ` +
      `Q ${(toeX + d * 2).toFixed(1)} ${(soleY - 3).toFixed(1)} ${(ax + d * 8).toFixed(1)} ${(ay + 1).toFixed(1)} ` +
      `L ${(ax + d * 2).toFixed(1)} ${topY.toFixed(1)} ` +
      `Q ${(heelX - d * 2).toFixed(1)} ${(ay + 1).toFixed(1)} ${heelX.toFixed(1)} ${soleY.toFixed(1)} Z`
    );
  }

  // Crisp chevron arrowhead centered at tip (x, y) pointing along angleRad
  function chevronPath(x, y, angleRad, size) {
    const s = size || 5.5;
    const a1 = angleRad + Math.PI * 0.78;
    const a2 = angleRad - Math.PI * 0.78;
    const x1 = x + Math.cos(a1) * s;
    const y1 = y + Math.sin(a1) * s;
    const x2 = x + Math.cos(a2) * s;
    const y2 = y + Math.sin(a2) * s;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function resolveHoldMs(opts, defaultMs) {
    if (opts && opts.holdMs != null && Number.isFinite(opts.holdMs)) {
      return Math.max(0, opts.holdMs);
    }
    return defaultMs;
  }

  function formatState(c, moveBadge) {
    let badge = moveBadge || "Move";
    if (c.phase === "hold") {
      badge = c.holdRemainingSec > 0 ? `Hold ${c.holdRemainingSec}s` : "Hold";
    } else if (c.phase === "return") {
      badge = "Return";
    } else if (c.phase === "rest") {
      badge = "Relax";
    }
    return {
      label: c.label,
      badge,
      dotType: c.dotType,
      cyclePct: c.cyclePct
    };
  }

  // =========================================================================
  // 1. PENDULUM SWINGS (Side Profile — Hinged Forward Over Table)
  // =========================================================================
  E.register("shoulder_pendulum_swings", {
    markup(uid) {
      return `
        <!-- Floor & Support Table -->
        <line x1="18" y1="224" x2="262" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.58">
          <rect x="24" y="128" width="82" height="9" rx="3" fill="var(--muted-foreground)" />
          <rect x="31" y="137" width="6" height="87" rx="2" fill="var(--muted-foreground)" opacity="0.85" />
          <rect x="93" y="137" width="6" height="87" rx="2" fill="var(--muted-foreground)" opacity="0.85" />
          <line x1="37" y1="154" x2="93" y2="154" stroke="var(--muted-foreground)" stroke-width="3" opacity="0.55" />
        </g>

        <!-- Motion Guides -->
        <g data-guides>
          <line id="${uid}-plumb" x1="134" y1="104" x2="134" y2="176" stroke="var(--muted-foreground)" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.55" />
          <ellipse id="${uid}-orbit" cx="134" cy="178" rx="22" ry="6.5" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.72" />
          <path d="${chevronPath(156, 178, Math.PI * 0.55, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
          <text x="140" y="28" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Let arm hang completely limp</text>
          <text x="134" y="202" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Small circles</text>
        </g>

        <!-- Background Staggered Leg & Unaffected Support Arm -->
        <g opacity="0.32" fill="var(--foreground)">
          <path id="${uid}-bg-thigh" d="" />
          <path id="${uid}-bg-shin" d="" />
          <path id="${uid}-bg-foot" d="" />
          <path id="${uid}-sup-upper" d="" />
          <path id="${uid}-sup-fore" d="" />
          <circle id="${uid}-sup-hand" cx="76" cy="126" r="4.5" />
        </g>

        <!-- Foreground Standing Leg -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-fg-thigh" d="" />
          <path id="${uid}-fg-shin" d="" />
          <path id="${uid}-fg-foot" d="" />
        </g>
        <circle id="${uid}-fg-knee" cx="170" cy="180" r="3.8" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.8" opacity="0.8" />

        <!-- Hinged Torso & Head -->
        <g fill="var(--foreground)" opacity="0.9">
          <path id="${uid}-torso" d="" />
          <path id="${uid}-neck" d="" />
          <circle id="${uid}-head" cx="118" cy="92" r="12.5" />
        </g>
        <circle id="${uid}-hip" cx="182" cy="138" r="3.8" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.8" />

        <!-- Affected Pendulum Arm (Active) -->
        <circle id="${uid}-glow" cx="134" cy="104" r="20" fill="url(#${uid}-glow)" opacity="0.45" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-arm-hand" cx="134" cy="170" r="4.6" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="134" cy="104" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="134" cy="140" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs) {
      const uid = ctx.uid;
      const period = 3600;
      const t = ((tMs % period) + period) % period;
      const angle = (t / period) * Math.PI * 2;
      const lagAngle = angle - 0.38;

      // Subtle body sway driving passive pendulum momentum
      const swayX = Math.cos(angle) * 3.4;
      const swayY = Math.sin(angle) * 1.4;

      const hx = 182 + swayX * 0.7;
      const hy = 138 + swayY * 0.5;
      const sx = 134 + swayX;
      const sy = 104 + swayY;

      // Legs: femur 48px > tibia 37px (ratio 1.30:1)
      const bgAnkleX = 208, bgAnkleY = 218;
      const bgKnee = ctx.solve2BoneIK(hx + 3, hy, bgAnkleX, bgAnkleY, 48, 37, "left");
      ctx.setLimb(ctx.$(`#${uid}-bg-thigh`), hx + 3, hy, bgKnee.x, bgKnee.y, 8.6, 6.2);
      ctx.setLimb(ctx.$(`#${uid}-bg-shin`), bgKnee.x, bgKnee.y, bgAnkleX, bgAnkleY, 5.8, 4.0);
      ctx.$(`#${uid}-bg-foot`).setAttribute("d", footPath(bgAnkleX, bgAnkleY, -1));

      const fgAnkleX = 162, fgAnkleY = 218;
      const fgKnee = ctx.solve2BoneIK(hx, hy, fgAnkleX, fgAnkleY, 48, 37, "left");
      ctx.setLimb(ctx.$(`#${uid}-fg-thigh`), hx, hy, fgKnee.x, fgKnee.y, 8.8, 6.3);
      ctx.setLimb(ctx.$(`#${uid}-fg-shin`), fgKnee.x, fgKnee.y, fgAnkleX, fgAnkleY, 6.0, 4.1);
      ctx.$(`#${uid}-fg-foot`).setAttribute("d", footPath(fgAnkleX, fgAnkleY, -1));
      setPos(ctx.$(`#${uid}-fg-knee`), fgKnee.x, fgKnee.y);

      // Hinged torso & head
      ctx.setLimb(ctx.$(`#${uid}-torso`), hx, hy, sx, sy, 10.2, 11.8);
      const headX = sx - 17;
      const headY = sy - 11;
      ctx.setLimb(ctx.$(`#${uid}-neck`), sx - 3, sy - 2, headX + 4, headY + 3, 4.6, 4.2);
      setPos(ctx.$(`#${uid}-head`), headX, headY);
      setPos(ctx.$(`#${uid}-hip`), hx, hy);

      // Unaffected support arm resting firmly on table (humerus 36 > forearm 29, ratio 1.24:1)
      const supHandX = 76, supHandY = 126;
      const supEl = ctx.solve2BoneIK(sx - 2, sy + 2, supHandX, supHandY, 36, 29, "up");
      ctx.setLimb(ctx.$(`#${uid}-sup-upper`), sx - 2, sy + 2, supEl.x, supEl.y, 6.0, 4.5);
      ctx.setLimb(ctx.$(`#${uid}-sup-fore`), supEl.x, supEl.y, supHandX, supHandY, 4.4, 3.3);
      setPos(ctx.$(`#${uid}-sup-hand`), supHandX, supHandY);

      // Affected pendulum arm hanging 100% limp vertically (humerus 36 > forearm 29)
      const rx = 18.5;
      const ry = 5.2;
      const swingX = Math.cos(lagAngle) * rx;
      const swingY = Math.sin(lagAngle) * ry;

      const elX = sx + swingX * 0.55;
      const elY = sy + 36 + swingY * 0.52;
      const handX = sx + swingX;
      const handY = sy + 65 + swingY;

      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), sx, sy, elX, elY, 6.2, 4.6);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), elX, elY, handX, handY, 4.5, 3.3);
      setPos(ctx.$(`#${uid}-arm-hand`), handX, handY);
      setPos(ctx.$(`#${uid}-sh-joint`), sx, sy);
      setPos(ctx.$(`#${uid}-el-joint`), elX, elY);
      setPos(ctx.$(`#${uid}-glow`), sx, sy);
      setOpacity(ctx.$(`#${uid}-glow`), 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(angle * 2)));

      setLine(ctx.$(`#${uid}-plumb`), sx, sy, sx, sy + 68);

      const half = t < period / 2;
      return {
        label: half ? "Gentle Clockwise Circles" : "Keep Shoulder Relaxed",
        badge: "Passive",
        dotType: "primary",
        cyclePct: (t / period) * 100
      };
    }
  });

  // =========================================================================
  // 2. TABLE SLIDES (Side Profile — Seated at Table)
  // =========================================================================
  E.register("shoulder_table_slides", {
    markup(uid) {
      return `
        <!-- Floor, Chair & Table -->
        <line x1="18" y1="224" x2="262" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.52">
          <!-- Chair on left -->
          <rect x="42" y="114" width="7" height="72" rx="3" fill="var(--muted-foreground)" />
          <rect x="42" y="180" width="56" height="8" rx="3" fill="var(--muted-foreground)" />
          <rect x="45" y="188" width="5" height="36" rx="2" fill="var(--muted-foreground)" />
          <rect x="89" y="188" width="5" height="36" rx="2" fill="var(--muted-foreground)" />
          <!-- Table on right -->
          <rect x="116" y="148" width="138" height="8" rx="3" fill="var(--muted-foreground)" />
          <rect x="124" y="156" width="6" height="68" rx="2" fill="var(--muted-foreground)" />
          <rect x="242" y="156" width="6" height="68" rx="2" fill="var(--muted-foreground)" />
        </g>

        <!-- Motion Guides -->
        <g data-guides>
          <line x1="132" y1="120" x2="196" y2="120" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.78" />
          <path d="${chevronPath(198, 120, 0, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />
          <text x="140" y="28" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Glide towel forward · Keep shoulder low</text>
          <text x="176" y="174" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Folded towel</text>
        </g>

        <!-- Sliding Cloth / Towel on Table -->
        <rect id="${uid}-towel" x="116" y="141" width="28" height="7" rx="3.5" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.3" opacity="0.85" />

        <!-- Background Leg & Assisting Arm -->
        <g opacity="0.30" fill="var(--foreground)">
          <path id="${uid}-bg-thigh" d="" />
          <path id="${uid}-bg-shin" d="" />
          <path id="${uid}-bg-foot" d="" />
          <path id="${uid}-bg-upper" d="" />
          <path id="${uid}-bg-fore" d="" />
        </g>

        <!-- Foreground Seated Leg (Femur 51 > Tibia 40) -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-fg-thigh" d="" />
          <path id="${uid}-fg-shin" d="" />
          <path id="${uid}-fg-foot" d="" />
        </g>
        <circle id="${uid}-knee" cx="113" cy="178" r="3.8" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.8" opacity="0.8" />

        <!-- Torso & Head -->
        <g fill="var(--foreground)" opacity="0.9">
          <path id="${uid}-torso" d="" />
          <path id="${uid}-neck" d="" />
          <circle id="${uid}-head" cx="72" cy="94" r="12.5" />
        </g>
        <circle id="${uid}-hip" cx="62" cy="173" r="3.8" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.8" />

        <!-- Active Affected Arm (2-bone IK to sliding hand) -->
        <circle id="${uid}-glow" cx="68" cy="118" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="68" cy="118" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-hand" cx="130" cy="141" r="4.6" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="68" cy="118" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="98" cy="148" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs: resolveHoldMs(opts, 3500),
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Slide Forward Gently",
        holdLabel: "2. Hold Comfortable Stretch",
        returnLabel: "3. Slide Back Upright",
        restLabel: "Relax Shoulders"
      });
      const p = c.p;

      // Seated pelvis & legs: femur 51px (62,173 -> 113,178), tibia 40px (113,178 -> 114,218), ratio 1.28:1
      const hx = 62, hy = 173;
      const kx = 113, ky = 178;
      const ax = 114, ay = 218;

      ctx.setLimb(ctx.$(`#${uid}-bg-thigh`), hx + 4, hy - 2, kx + 5, ky - 2, 8.4, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-bg-shin`), kx + 5, ky - 2, ax + 6, ay, 5.6, 3.9);
      ctx.$(`#${uid}-bg-foot`).setAttribute("d", footPath(ax + 6, ay, 1));

      ctx.setLimb(ctx.$(`#${uid}-fg-thigh`), hx, hy, kx, ky, 8.8, 6.2);
      ctx.setLimb(ctx.$(`#${uid}-fg-shin`), kx, ky, ax, ay, 5.8, 4.0);
      ctx.$(`#${uid}-fg-foot`).setAttribute("d", footPath(ax, ay, 1));
      setPos(ctx.$(`#${uid}-knee`), kx, ky);
      setPos(ctx.$(`#${uid}-hip`), hx, hy);

      // Gentle torso hinge forward from hips (-84 deg upright -> -45 deg forward)
      const torsoAngle = ctx.lerp(-84, -45, p) * (Math.PI / 180);
      const torsoLen = 56;
      const sx = hx + Math.cos(torsoAngle) * torsoLen;
      const sy = hy + Math.sin(torsoAngle) * torsoLen;

      ctx.setLimb(ctx.$(`#${uid}-torso`), hx, hy, sx, sy, 10.4, 11.8);
      const headX = sx + Math.cos(torsoAngle) * 23;
      const headY = sy + Math.sin(torsoAngle) * 23;
      ctx.setLimb(ctx.$(`#${uid}-neck`), sx, sy - 2, headX - Math.cos(torsoAngle) * 9, headY - Math.sin(torsoAngle) * 9, 4.6, 4.2);
      setPos(ctx.$(`#${uid}-head`), headX, headY);

      // Towel & hand slide forward across tabletop
      const handX = ctx.lerp(130, 184, p);
      const handY = 140;
      const towelEl = ctx.$(`#${uid}-towel`);
      if (towelEl) towelEl.setAttribute("x", (handX - 14).toFixed(1));

      // Background assisting arm (slightly behind)
      const bgEl = ctx.solve2BoneIK(sx + 3, sy - 2, handX + 4, handY - 2, 46, 37, "down");
      ctx.setLimb(ctx.$(`#${uid}-bg-upper`), sx + 3, sy - 2, bgEl.x, bgEl.y, 6.0, 4.5);
      ctx.setLimb(ctx.$(`#${uid}-bg-fore`), bgEl.x, bgEl.y, handX + 4, handY - 2, 4.5, 3.3);

      // Active affected arm via 2-bone IK (humerus 46 > forearm 37, ratio 1.24:1)
      const el = ctx.solve2BoneIK(sx, sy, handX, handY, 46, 37, "down");
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), sx, sy, el.x, el.y, 6.5, 4.8);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), el.x, el.y, handX, handY, 4.8, 3.5);
      setPos(ctx.$(`#${uid}-hand`), handX, handY);
      setPos(ctx.$(`#${uid}-sh-joint`), sx, sy);
      setPos(ctx.$(`#${uid}-el-joint`), el.x, el.y);

      setPos(ctx.$(`#${uid}-glow`), sx, sy);
      setPos(ctx.$(`#${uid}-sglow`), sx, sy);
      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.15 : 0.18 + 0.55 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Slide");
    }
  });

  // =========================================================================
  // 3. WALL SLIDES (Side Profile — Standing Facing Wall on Right)
  // =========================================================================
  E.register("shoulder_wall_slides", {
    markup(uid) {
      return `
        <!-- Floor & Vertical Wall on Right -->
        <line x1="20" y1="224" x2="256" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.54">
          <rect x="216" y="24" width="22" height="200" rx="2" fill="var(--muted-foreground)" opacity="0.45" />
          <line x1="216" y1="24" x2="216" y2="224" stroke="var(--muted-foreground)" stroke-width="2.5" />
          <line x1="222" y1="54" x2="234" y2="54" stroke="var(--border)" stroke-width="1.4" />
          <line x1="222" y1="98" x2="234" y2="98" stroke="var(--border)" stroke-width="1.4" />
          <line x1="222" y1="142" x2="234" y2="142" stroke="var(--border)" stroke-width="1.4" />
          <line x1="222" y1="186" x2="234" y2="186" stroke="var(--border)" stroke-width="1.4" />
        </g>

        <!-- Motion Guides -->
        <g data-guides>
          <line x1="202" y1="30" x2="202" y2="108" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.78" />
          <path d="${chevronPath(202, 28, -Math.PI / 2, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
          <line x1="130" y1="68" x2="130" y2="140" stroke="var(--muted-foreground)" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.55" />
          <text x="100" y="28" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Slide smoothly up wall</text>
          <text x="68" y="106" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Keep ribs down</text>
        </g>

        <!-- Sliding Towel Pad Against Wall -->
        <rect id="${uid}-pad" x="210" y="96" width="6" height="18" rx="3" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.2" opacity="0.85" />

        <!-- Background Leg & Relaxed Opposite Arm -->
        <g opacity="0.30" fill="var(--foreground)">
          <path id="${uid}-bg-thigh" d="" />
          <path id="${uid}-bg-shin" d="" />
          <path id="${uid}-bg-foot" d="" />
          <path id="${uid}-bg-upper" d="" />
          <path id="${uid}-bg-fore" d="" />
        </g>

        <!-- Foreground Standing Leg (Femur 49 > Tibia 38) -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-fg-thigh" d="" />
          <path id="${uid}-fg-shin" d="" />
          <path id="${uid}-fg-foot" d="" />
        </g>
        <circle id="${uid}-knee" cx="152" cy="182" r="3.8" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.8" opacity="0.8" />

        <!-- Upright Torso & Head -->
        <g fill="var(--foreground)" opacity="0.9">
          <path id="${uid}-torso" d="" />
          <path id="${uid}-neck" d="" />
          <circle id="${uid}-head" cx="154" cy="56" r="12" />
        </g>
        <circle id="${uid}-hip" cx="150" cy="136" r="3.8" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.8" />

        <!-- Active Sliding Arm (2-bone IK to wall hand) -->
        <circle id="${uid}-glow" cx="152" cy="80" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="152" cy="80" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-hand" cx="211" cy="104" r="4.5" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="152" cy="80" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="182" cy="108" r="3.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs: resolveHoldMs(opts, 3000),
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Slide Hand Up Wall",
        holdLabel: "2. Pause Without Shrugging",
        returnLabel: "3. Slide Down Slowly",
        restLabel: "Relax Arm"
      });
      const p = c.p;

      // Slight gentle lean-in as arm slides overhead (keeps back neutral, no arching)
      const shiftX = ctx.lerp(0, 7.5, p);
      const hx = 148 + shiftX * 0.65;
      const hy = 136;
      const sx = 152 + shiftX;
      const sy = 80 - p * 1.5;

      // Standing legs: femur 49 > tibia 38 (ratio 1.29:1)
      const bgAnkleX = 128, bgAnkleY = 218;
      const bgKnee = ctx.solve2BoneIK(hx - 3, hy, bgAnkleX, bgAnkleY, 49, 38, "right");
      ctx.setLimb(ctx.$(`#${uid}-bg-thigh`), hx - 3, hy, bgKnee.x, bgKnee.y, 8.6, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-bg-shin`), bgKnee.x, bgKnee.y, bgAnkleX, bgAnkleY, 5.7, 3.9);
      ctx.$(`#${uid}-bg-foot`).setAttribute("d", footPath(bgAnkleX, bgAnkleY, 1));

      const fgAnkleX = 152, fgAnkleY = 218;
      const fgKnee = ctx.solve2BoneIK(hx, hy, fgAnkleX, fgAnkleY, 49, 38, "right");
      ctx.setLimb(ctx.$(`#${uid}-fg-thigh`), hx, hy, fgKnee.x, fgKnee.y, 8.8, 6.2);
      ctx.setLimb(ctx.$(`#${uid}-fg-shin`), fgKnee.x, fgKnee.y, fgAnkleX, fgAnkleY, 5.9, 4.0);
      ctx.$(`#${uid}-fg-foot`).setAttribute("d", footPath(fgAnkleX, fgAnkleY, 1));
      setPos(ctx.$(`#${uid}-knee`), fgKnee.x, fgKnee.y);
      setPos(ctx.$(`#${uid}-hip`), hx, hy);

      // Upright torso & head
      ctx.setLimb(ctx.$(`#${uid}-torso`), hx, hy, sx, sy, 10.2, 11.4);
      const headX = sx + 2;
      const headY = sy - 23;
      ctx.setLimb(ctx.$(`#${uid}-neck`), sx, sy - 3, headX, headY + 9, 4.4, 4.1);
      setPos(ctx.$(`#${uid}-head`), headX, headY);

      // Inactive background arm resting comfortably at side
      ctx.setLimb(ctx.$(`#${uid}-bg-upper`), sx - 3, sy + 2, sx - 6, sy + 42, 6.0, 4.4);
      ctx.setLimb(ctx.$(`#${uid}-bg-fore`), sx - 6, sy + 42, sx - 3, sy + 74, 4.4, 3.2);

      // Active wall-sliding arm via 2-bone IK (humerus 44 > forearm 35, ratio 1.26:1)
      const handX = 210;
      const handY = ctx.lerp(104, 32, p);
      const padEl = ctx.$(`#${uid}-pad`);
      if (padEl) padEl.setAttribute("y", (handY - 9).toFixed(1));

      const el = ctx.solve2BoneIK(sx, sy, handX, handY, 44, 35, "down");
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), sx, sy, el.x, el.y, 6.5, 4.8);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), el.x, el.y, handX, handY, 4.7, 3.4);
      setPos(ctx.$(`#${uid}-hand`), handX, handY);
      setPos(ctx.$(`#${uid}-sh-joint`), sx, sy);
      setPos(ctx.$(`#${uid}-el-joint`), el.x, el.y);

      setPos(ctx.$(`#${uid}-glow`), sx, sy);
      setPos(ctx.$(`#${uid}-sglow`), sx, sy);
      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.15 : 0.18 + 0.56 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Slide Up");
    }
  });

  // =========================================================================
  // 4. WAND SHOULDER FLEXION (Side Profile — Supine Hook-Lying on Mat)
  // =========================================================================
  E.register("shoulder_wand_flexion", {
    markup(uid) {
      return `
        <!-- Exercise Mat & Head Pillow -->
        <line x1="16" y1="218" x2="264" y2="218" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <rect x="20" y="208" width="240" height="10" rx="5" fill="var(--muted-foreground)" opacity="0.46" />
        <rect x="40" y="193" width="44" height="15" rx="7.5" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.3" opacity="0.72" />

        <!-- Motion Guides -->
        <g data-guides>
          <path d="M 163 176 A 71 71 0 0 0 34 155" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.72" />
          <path d="${chevronPath(46, 141, 2.38, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />
          <text x="140" y="28" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Good arm assists wand overhead</text>
          <text x="108" y="108" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Arc overhead</text>
        </g>

        <!-- Background Leg & Healthy Assisting Arm -->
        <g opacity="0.32" fill="var(--foreground)">
          <path id="${uid}-bg-thigh" d="" />
          <path id="${uid}-bg-shin" d="" />
          <path id="${uid}-bg-foot" d="" />
          <path id="${uid}-bg-upper" d="" />
          <path id="${uid}-bg-fore" d="" />
        </g>

        <!-- Supine Torso, Head & Hook-Lying Foreground Leg (Femur 50 > Tibia 39) -->
        <g fill="var(--foreground)" opacity="0.88">
          <path id="${uid}-fg-thigh" d="" />
          <path id="${uid}-fg-shin" d="" />
          <path id="${uid}-fg-foot" d="" />
          <path id="${uid}-torso" d="" />
          <path id="${uid}-neck" d="" />
          <circle id="${uid}-head" cx="64" cy="183" r="12" />
        </g>
        <circle id="${uid}-knee" cx="178" cy="166" r="3.8" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.8" opacity="0.8" />
        <circle id="${uid}-hip" cx="152" cy="196" r="3.8" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.8" />

        <!-- Wand / Broomstick Prop (Perspective Bar Gripped by Both Hands) -->
        <line id="${uid}-wand" x1="158" y1="180" x2="176" y2="168" stroke="var(--muted-foreground)" stroke-width="4.8" stroke-linecap="round" opacity="0.85" />
        <circle id="${uid}-bg-hand" cx="170" cy="172" r="4" fill="var(--foreground)" opacity="0.45" />

        <!-- Active Affected Arm (Humerus 42 > Forearm 33) -->
        <circle id="${uid}-glow" cx="94" cy="193" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="94" cy="193" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-hand" cx="163" cy="176" r="4.6" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="94" cy="193" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="132" cy="185" r="3.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2400,
        holdMs: resolveHoldMs(opts, 3500),
        returnMs: 2400,
        restMs: 900,
        moveLabel: "1. Lift Wand Overhead",
        holdLabel: "2. Hold Gentle Stretch",
        returnLabel: "3. Lower to Thighs",
        restLabel: "Rest on Mat"
      });
      const p = c.p;

      // Supine hook-lying body
      const sx = 94, sy = 193;
      const hx = 152, hy = 196;
      const ankleX = 216, ankleY = 202;

      // Hook-lying knees: femur 50 > tibia 39 (ratio 1.28:1)
      const bgKnee = ctx.solve2BoneIK(hx + 3, hy - 2, ankleX + 7, ankleY, 50, 39, "up");
      ctx.setLimb(ctx.$(`#${uid}-bg-thigh`), hx + 3, hy - 2, bgKnee.x, bgKnee.y, 8.5, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-bg-shin`), bgKnee.x, bgKnee.y, ankleX + 7, ankleY, 5.6, 3.9);
      ctx.$(`#${uid}-bg-foot`).setAttribute("d", footPath(ankleX + 7, ankleY, 1));

      const fgKnee = ctx.solve2BoneIK(hx, hy, ankleX, ankleY, 50, 39, "up");
      ctx.setLimb(ctx.$(`#${uid}-fg-thigh`), hx, hy, fgKnee.x, fgKnee.y, 8.8, 6.2);
      ctx.setLimb(ctx.$(`#${uid}-fg-shin`), fgKnee.x, fgKnee.y, ankleX, ankleY, 5.8, 4.0);
      ctx.$(`#${uid}-fg-foot`).setAttribute("d", footPath(ankleX, ankleY, 1));
      setPos(ctx.$(`#${uid}-knee`), fgKnee.x, fgKnee.y);

      ctx.setLimb(ctx.$(`#${uid}-torso`), hx, hy, sx, sy, 10.4, 11.4);
      ctx.setLimb(ctx.$(`#${uid}-neck`), sx - 8, sy - 2, 74, 186, 4.6, 4.2);

      // Smooth semicircular arc from thighs (-14 deg) overhead toward floor (-148 deg)
      const arcRad = ctx.lerp(-14, -148, p) * (Math.PI / 180);
      const reach = 73;
      const handX = sx + Math.cos(arcRad) * reach;
      const handY = sy + Math.sin(arcRad) * reach;

      // Active arm (humerus 42 > forearm 33, ratio 1.27:1; consistent anatomical flexion via "ccw" across full overhead arc)
      const el = ctx.solve2BoneIK(sx, sy, handX, handY, 42, 33, "ccw");
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), sx, sy, el.x, el.y, 6.3, 4.7);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), el.x, el.y, handX, handY, 4.6, 3.4);
      setPos(ctx.$(`#${uid}-hand`), handX, handY);
      setPos(ctx.$(`#${uid}-el-joint`), el.x, el.y);

      // Background assisting arm & 3D oblique wand bar
      const bgHandX = handX + 10;
      const bgHandY = handY - 6;
      const bgEl = ctx.solve2BoneIK(sx + 6, sy - 3, bgHandX, bgHandY, 42, 33, "ccw");
      ctx.setLimb(ctx.$(`#${uid}-bg-upper`), sx + 6, sy - 3, bgEl.x, bgEl.y, 5.8, 4.3);
      ctx.setLimb(ctx.$(`#${uid}-bg-fore`), bgEl.x, bgEl.y, bgHandX, bgHandY, 4.3, 3.2);
      setPos(ctx.$(`#${uid}-bg-hand`), bgHandX, bgHandY);

      // Wand extends slightly past both grips for instant readability
      setLine(ctx.$(`#${uid}-wand`), handX - 8, handY + 5, bgHandX + 9, bgHandY - 5.5);

      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.15 : 0.18 + 0.56 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Lift Arc");
    }
  });

  // =========================================================================
  // 5. WAND EXTERNAL ROTATION (Front Seated View — Elbow Tucked at Side)
  // =========================================================================
  E.register("shoulder_wand_external_rotation", {
    markup(uid) {
      return `
        <!-- Subtle Seated Chair Back -->
        <rect x="82" y="102" width="100" height="96" rx="14" fill="var(--muted-foreground)" opacity="0.18" stroke="var(--border)" stroke-width="1.5" />

        <!-- Motion Guides -->
        <g data-guides>
          <path d="M 168 175 Q 194 182 216 170" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.82" />
          <path d="${chevronPath(218, 169, -0.45, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
          <text x="140" y="26" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Push wand gently right</text>
          <text x="140" y="238" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Keep elbow pinned to towel</text>
        </g>

        <!-- Seated Front-View Torso, Lap & Head -->
        <g fill="var(--foreground)" opacity="0.88">
          <!-- Seated thighs / lap -->
          <path d="M 96 178 Q 92 204 100 220 L 128 220 L 132 192 L 136 220 L 164 220 Q 172 204 168 178 Z" opacity="0.65" />
          <!-- Anatomical upper torso -->
          <path d="M 98 96 Q 132 86 166 96 Q 170 116 158 176 L 106 176 Q 94 116 98 96 Z" />
          <!-- Neck & Head -->
          <rect x="125" y="72" width="14" height="18" rx="6" />
          <circle cx="132" cy="58" r="15.5" />
        </g>

        <!-- Rolled Towel Tucked Between Ribs & Affected Elbow -->
        <ellipse cx="163" cy="142" rx="7.5" ry="11" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.5" opacity="0.92" />
        <line x1="160" y1="138" x2="166" y2="146" stroke="var(--muted-foreground)" stroke-width="1.2" opacity="0.7" />

        <!-- Healthy Assisting Left Arm (Viewer's Left, Pushing Wand Rightward) -->
        <g fill="var(--foreground)" opacity="0.42">
          <path id="${uid}-help-upper" d="" />
          <path id="${uid}-help-fore" d="" />
        </g>
        <circle id="${uid}-help-el" cx="84" cy="138" r="3.4" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.6" opacity="0.75" />

        <!-- Horizontal Wand / Stick Prop -->
        <line id="${uid}-wand" x1="66" y1="155" x2="188" y2="155" stroke="var(--muted-foreground)" stroke-width="5" stroke-linecap="round" opacity="0.88" />
        <circle id="${uid}-help-hand" cx="86" cy="155" r="4.6" fill="var(--foreground)" opacity="0.65" />

        <!-- Affected Right Arm (Viewer's Right, Active External Rotation) -->
        <circle id="${uid}-glow" cx="166" cy="98" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="166" cy="98" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-hand" cx="166" cy="155" r="5" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="166" cy="98" r="4.5" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="174" cy="144" r="4.2" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs: resolveHoldMs(opts, 3500),
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Rotate Forearm Outward",
        holdLabel: "2. Hold Gentle Rotation",
        returnLabel: "3. Return Across Belly",
        restLabel: "Relax Shoulder"
      });
      const p = c.p;

      // Affected shoulder & elbow PINNED strictly against towel at ribs (humerus 46.7px)
      const sx = 166, sy = 98;
      const ex = 174, ey = 144;
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), sx, sy, ex, ey, 6.8, 5.0);

      // External rotation around pinned elbow: -12 deg (midline) -> +62 deg (outward right)
      const phi = ctx.lerp(-12, 62, p) * (Math.PI / 180);
      const handX = ex + Math.sin(phi) * 38;
      const handY = ey + 7 + Math.cos(phi) * 5;
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), ex, ey, handX, handY, 5.0, 3.8);
      setPos(ctx.$(`#${uid}-hand`), handX, handY);

      // Horizontal wand slides smoothly rightward with both hands
      const helpHandX = handX - 80;
      const helpHandY = handY;
      setLine(ctx.$(`#${uid}-wand`), helpHandX - 18, handY, handX + 18, handY);
      setPos(ctx.$(`#${uid}-help-hand`), helpHandX, helpHandY);

      // Healthy assisting left arm solved via 2-bone IK (humerus 46 > forearm 37)
      const helpEl = ctx.solve2BoneIK(98, 98, helpHandX, helpHandY, 46, 37, "left");
      ctx.setLimb(ctx.$(`#${uid}-help-upper`), 98, 98, helpEl.x, helpEl.y, 6.4, 4.7);
      ctx.setLimb(ctx.$(`#${uid}-help-fore`), helpEl.x, helpEl.y, helpHandX, helpHandY, 4.7, 3.5);
      setPos(ctx.$(`#${uid}-help-el`), helpEl.x, helpEl.y);

      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.16 : 0.18 + 0.56 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Rotate Out");
    }
  });

  // =========================================================================
  // 6. BEHIND-THE-BACK TOWEL STRETCH (Back View — Standing Upright)
  // =========================================================================
  E.register("shoulder_towel_internal_rotation_stretch", {
    markup(uid) {
      return `
        <!-- Motion Guides -->
        <g data-guides>
          <line x1="158" y1="156" x2="158" y2="112" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.8" />
          <path d="${chevronPath(158, 110, -Math.PI / 2, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
          <text x="140" y="24" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Top hand gently pulls towel up</text>
          <text x="48" y="236" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Back view</text>
        </g>

        <!-- Standing Rear-View Silhouette (Head, Torso, Hips, Upper Legs) -->
        <g fill="var(--foreground)" opacity="0.86">
          <path d="M 114 174 L 136 174 L 134 226 L 116 226 Z" opacity="0.62" />
          <path d="M 144 174 L 166 174 L 164 226 L 146 226 Z" opacity="0.62" />
          <path d="M 104 86 Q 140 76 176 86 Q 178 112 164 156 L 168 176 L 112 176 L 116 156 Q 102 112 104 86 Z" />
          <rect x="133" y="62" width="14" height="17" rx="6" />
          <circle cx="140" cy="49" r="14.5" />
        </g>

        <!-- Subtle Rear Anatomical Spine & Scapulae Landmarks -->
        <g opacity="0.34" fill="none" stroke="var(--card)" stroke-width="1.5">
          <line x1="140" y1="84" x2="140" y2="162" stroke-dasharray="3 4" />
          <path d="M 114 96 L 132 100 L 128 128 Z" />
          <path d="M 166 96 L 148 100 L 152 128 Z" />
        </g>

        <!-- Draped Bath Towel Behind Back -->
        <line id="${uid}-towel" x1="116" y1="74" x2="146" y2="168" stroke="var(--border)" stroke-width="11" stroke-linecap="round" opacity="0.92" />
        <line id="${uid}-towel-edge" x1="116" y1="74" x2="146" y2="168" stroke="var(--muted-foreground)" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.65" />

        <!-- Healthy Top Assisting Arm (Viewer's Left, Pulling Upward) -->
        <g fill="var(--foreground)" opacity="0.44">
          <path id="${uid}-top-upper" d="" />
          <path id="${uid}-top-fore" d="" />
          <circle id="${uid}-top-hand" cx="116" cy="74" r="4.5" />
        </g>
        <circle id="${uid}-top-el" cx="96" cy="52" r="3.4" fill="var(--card)" stroke="var(--muted-foreground)" stroke-width="1.6" opacity="0.75" />

        <!-- Affected Lower Arm Behind Back (Viewer's Right, Active Stretch) -->
        <circle id="${uid}-glow" cx="174" cy="88" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="174" cy="88" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-bot-hand" cx="146" cy="154" r="4.8" fill="var(--primary)" />
        <circle id="${uid}-sh-joint" cx="174" cy="88" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-el-joint" cx="182" cy="130" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs: resolveHoldMs(opts, 4000),
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Pull Towel Gently Up",
        holdLabel: "2. Hold Mild Back Stretch",
        returnLabel: "3. Ease Hand Down",
        restLabel: "Relax Shoulders"
      });
      const p = c.p;

      // Top healthy hand pulls towel upward over left shoulder
      const topHandX = ctx.lerp(116, 114, p);
      const topHandY = ctx.lerp(74, 48, p);
      const topEl = ctx.solve2BoneIK(106, 86, topHandX, topHandY, 36, 29, "left");
      ctx.setLimb(ctx.$(`#${uid}-top-upper`), 106, 86, topEl.x, topEl.y, 6.0, 4.5);
      ctx.setLimb(ctx.$(`#${uid}-top-fore`), topEl.x, topEl.y, topHandX, topHandY, 4.5, 3.3);
      setPos(ctx.$(`#${uid}-top-hand`), topHandX, topHandY);
      setPos(ctx.$(`#${uid}-top-el`), topEl.x, topEl.y);

      // Affected lower hand glides gently upward behind back (humerus 44 > forearm 35, ratio 1.26:1)
      const botHandX = ctx.lerp(146, 136, p);
      const botHandY = ctx.lerp(154, 118, p);
      const botEl = ctx.solve2BoneIK(174, 88, botHandX, botHandY, 44, 35, "right");
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), 174, 88, botEl.x, botEl.y, 6.5, 4.8);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), botEl.x, botEl.y, botHandX, botHandY, 4.8, 3.5);
      setPos(ctx.$(`#${uid}-bot-hand`), botHandX, botHandY);
      setPos(ctx.$(`#${uid}-el-joint`), botEl.x, botEl.y);

      // Towel runs smoothly from top hand through bottom hand with short draped tail
      const dx = botHandX - topHandX;
      const dy = botHandY - topHandY;
      const len = Math.hypot(dx, dy) || 1;
      const tailX = botHandX + (dx / len) * 14;
      const tailY = botHandY + (dy / len) * 14;
      setLine(ctx.$(`#${uid}-towel`), topHandX, topHandY, tailX, tailY);
      setLine(ctx.$(`#${uid}-towel-edge`), topHandX, topHandY, tailX, tailY);

      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.16 : 0.18 + 0.56 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Glide Up");
    }
  });

  // =========================================================================
  // 7. SHOULDER BLADE SQUEEZES (Back View — Upper Torso Focus)
  // =========================================================================
  E.register("shoulder_scapular_squeezes", {
    markup(uid) {
      return `
        <!-- Subtle Chair Backrest Hint -->
        <rect x="86" y="184" width="108" height="40" rx="10" fill="var(--muted-foreground)" opacity="0.22" />

        <!-- Motion Guides -->
        <g data-guides>
          <text x="140" y="24" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Squeeze blades back &amp; down</text>
          <text x="140" y="238" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Keep neck tall · Don't shrug</text>
        </g>

        <!-- Rear Upper-Body Torso & Head -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-torso" d="M 88 96 Q 140 82 192 96 Q 194 134 176 206 L 104 206 Q 86 134 88 96 Z" />
          <rect x="131" y="64" width="18" height="24" rx="7" />
          <circle cx="140" cy="49" r="17.5" />
        </g>

        <!-- Central Spine Landmark -->
        <line x1="140" y1="90" x2="140" y2="196" stroke="var(--card)" stroke-width="2" stroke-dasharray="4 4" opacity="0.45" />

        <!-- Rhomboid / Mid-Trap Activation Glow -->
        <ellipse id="${uid}-mid-glow" cx="140" cy="128" rx="30" ry="24" fill="url(#${uid}-glow)" opacity="0.15" />
        <ellipse id="${uid}-mid-sglow" cx="140" cy="128" rx="32" ry="26" fill="url(#${uid}-success-glow)" opacity="0" />

        <!-- Left & Right Anatomical Shoulder Blades (Scapulae) -->
        <path id="${uid}-scap-l" d="" fill="var(--primary)" fill-opacity="0.28" stroke="var(--primary)" stroke-width="2" stroke-linejoin="round" />
        <path id="${uid}-scap-r" d="" fill="var(--primary)" fill-opacity="0.28" stroke="var(--primary)" stroke-width="2" stroke-linejoin="round" />

        <!-- Dynamic Squeeze Arrows (Inside data-guides) -->
        <g data-guides>
          <line id="${uid}-arr-l" x1="92" y1="126" x2="122" y2="126" stroke="var(--success)" stroke-width="2.2" stroke-linecap="round" opacity="0.4" />
          <path id="${uid}-ch-l" d="${chevronPath(124, 126, 0, 5.5)}" fill="none" stroke="var(--success)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.4" />
          <line id="${uid}-arr-r" x1="188" y1="126" x2="158" y2="126" stroke="var(--success)" stroke-width="2.2" stroke-linecap="round" opacity="0.4" />
          <path id="${uid}-ch-r" d="${chevronPath(156, 126, Math.PI, 5.5)}" fill="none" stroke="var(--success)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.4" />
        </g>

        <!-- Bilateral Arms Relaxed at Sides (Elbows Bent ~90 deg) -->
        <path id="${uid}-l-upper" d="" fill="var(--primary)" opacity="0.88" />
        <path id="${uid}-l-fore" d="" fill="var(--primary)" opacity="0.72" />
        <path id="${uid}-r-upper" d="" fill="var(--primary)" opacity="0.88" />
        <path id="${uid}-r-fore" d="" fill="var(--primary)" opacity="0.72" />
        <circle id="${uid}-l-sh" cx="88" cy="98" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-r-sh" cx="192" cy="98" r="4.6" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-l-el" cx="76" cy="146" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
        <circle id="${uid}-r-el" cx="204" cy="146" r="3.8" fill="var(--card)" stroke="var(--primary)" stroke-width="2" />
      `;
    },
    init(ctx) {
      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 1800,
        holdMs: resolveHoldMs(opts, 5000),
        returnMs: 1800,
        restMs: 1000,
        moveLabel: "1. Draw Blades Back & Down",
        holdLabel: "2. Hold Gentle Squeeze",
        returnLabel: "3. Release Smoothly",
        restLabel: "Relax Shoulders"
      });
      const p = c.p;

      // Scapular retraction (+inward toward spine) & depression (+downward away from ears)
      const inShift = p * 9.5;
      const downShift = p * 5.0;

      // Left scapula anatomical triangular wing
      const lTopOutX = 99 + inShift, lTopOutY = 101 + downShift;
      const lTopInX = 124 + inShift, lTopInY = 105 + downShift;
      const lBotX = 117 + inShift * 1.05, lBotY = 148 + downShift;
      const scapL = ctx.$(`#${uid}-scap-l`);
      if (scapL) {
        scapL.setAttribute(
          "d",
          `M ${lTopOutX.toFixed(1)} ${lTopOutY.toFixed(1)} ` +
          `Q ${((lTopOutX + lTopInX) / 2).toFixed(1)} ${(lTopOutY - 3).toFixed(1)} ${lTopInX.toFixed(1)} ${lTopInY.toFixed(1)} ` +
          `L ${lBotX.toFixed(1)} ${lBotY.toFixed(1)} ` +
          `Q ${(lTopOutX + 5).toFixed(1)} ${(lBotY - 14).toFixed(1)} ${lTopOutX.toFixed(1)} ${lTopOutY.toFixed(1)} Z`
        );
        scapL.setAttribute("fill-opacity", (0.24 + 0.44 * p).toFixed(2));
        scapL.setAttribute("stroke", c.phase === "hold" ? "var(--success)" : "var(--primary)");
      }

      // Right scapula mirrored
      const rTopOutX = 181 - inShift, rTopOutY = 101 + downShift;
      const rTopInX = 156 - inShift, rTopInY = 105 + downShift;
      const rBotX = 163 - inShift * 1.05, rBotY = 148 + downShift;
      const scapR = ctx.$(`#${uid}-scap-r`);
      if (scapR) {
        scapR.setAttribute(
          "d",
          `M ${rTopOutX.toFixed(1)} ${rTopOutY.toFixed(1)} ` +
          `Q ${((rTopOutX + rTopInX) / 2).toFixed(1)} ${(rTopOutY - 3).toFixed(1)} ${rTopInX.toFixed(1)} ${rTopInY.toFixed(1)} ` +
          `L ${rBotX.toFixed(1)} ${rBotY.toFixed(1)} ` +
          `Q ${(rTopOutX - 5).toFixed(1)} ${(rBotY - 14).toFixed(1)} ${rTopOutX.toFixed(1)} ${rTopOutY.toFixed(1)} Z`
        );
        scapR.setAttribute("fill-opacity", (0.24 + 0.44 * p).toFixed(2));
        scapR.setAttribute("stroke", c.phase === "hold" ? "var(--success)" : "var(--primary)");
      }

      // Bilateral arms draw slightly back & down with shoulder girdle (humerus 48 > forearm 37, ratio 1.30:1)
      const lShX = 88 + p * 5.5, lShY = 98 + downShift;
      const lElX = 76 + p * 5.0, lElY = 145 + downShift;
      const lHaX = 80 + p * 3.5, lHaY = 181 + downShift;
      ctx.setLimb(ctx.$(`#${uid}-l-upper`), lShX, lShY, lElX, lElY, 7.2, 5.4);
      ctx.setLimb(ctx.$(`#${uid}-l-fore`), lElX, lElY, lHaX, lHaY, 5.2, 3.8);
      setPos(ctx.$(`#${uid}-l-sh`), lShX, lShY);
      setPos(ctx.$(`#${uid}-l-el`), lElX, lElY);

      const rShX = 192 - p * 5.5, rShY = 98 + downShift;
      const rElX = 204 - p * 5.0, rElY = 145 + downShift;
      const rHaX = 200 - p * 3.5, rHaY = 181 + downShift;
      ctx.setLimb(ctx.$(`#${uid}-r-upper`), rShX, rShY, rElX, rElY, 7.2, 5.4);
      ctx.setLimb(ctx.$(`#${uid}-r-fore`), rElX, rElY, rHaX, rHaY, 5.2, 3.8);
      setPos(ctx.$(`#${uid}-r-sh`), rShX, rShY);
      setPos(ctx.$(`#${uid}-r-el`), rElX, rElY);

      // Squeeze arrow highlight & rhomboid glow
      const arrOp = 0.25 + 0.72 * p;
      setOpacity(ctx.$(`#${uid}-arr-l`), arrOp);
      setOpacity(ctx.$(`#${uid}-ch-l`), arrOp);
      setOpacity(ctx.$(`#${uid}-arr-r`), arrOp);
      setOpacity(ctx.$(`#${uid}-ch-r`), arrOp);
      setOpacity(ctx.$(`#${uid}-mid-glow`), c.phase === "hold" ? 0.2 : 0.12 + 0.55 * p);
      setOpacity(ctx.$(`#${uid}-mid-sglow`), c.phase === "hold" ? 0.78 : 0.15 * p);

      return formatState(c, "Squeeze");
    }
  });

  // =========================================================================
  // 8. ISOMETRIC EXTERNAL ROTATION (Front View — Standing Beside Wall on Right)
  // =========================================================================
  E.register("shoulder_isometric_external_rotation", {
    markup(uid) {
      return `
        <!-- Floor & Vertical Wall on Right -->
        <line x1="18" y1="224" x2="256" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.55">
          <rect x="200" y="24" width="26" height="200" rx="2" fill="var(--muted-foreground)" opacity="0.45" />
          <line x1="200" y1="24" x2="200" y2="224" stroke="var(--muted-foreground)" stroke-width="2.6" />
          <line x1="207" y1="58" x2="220" y2="58" stroke="var(--border)" stroke-width="1.4" />
          <line x1="207" y1="104" x2="220" y2="104" stroke="var(--border)" stroke-width="1.4" />
          <line x1="207" y1="150" x2="220" y2="150" stroke="var(--border)" stroke-width="1.4" />
          <line x1="207" y1="194" x2="220" y2="194" stroke="var(--border)" stroke-width="1.4" />
        </g>

        <!-- Motion / Isometric Force Guides -->
        <g data-guides>
          <text id="${uid}-cue" x="134" y="24" text-anchor="middle" fill="var(--primary)" font-size="12" font-weight="600">Press gently · Don't move</text>
          <text x="118" y="240" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Isometric · Zero joint motion</text>
          <!-- Pulsing force arrows & wave arcs into the wall -->
          <line id="${uid}-f-arr" x1="196" y1="128" x2="222" y2="128" stroke="var(--warning)" stroke-width="2.2" stroke-linecap="round" opacity="0.2" />
          <path id="${uid}-f-ch" d="${chevronPath(224, 128, 0, 5.5)}" fill="none" stroke="var(--warning)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.2" />
          <path id="${uid}-w1" d="M 204 118 Q 210 128 204 138" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" opacity="0" />
          <path id="${uid}-w2" d="M 210 114 Q 218 128 210 142" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" opacity="0" />
          <path id="${uid}-w3" d="M 216 110 Q 226 128 216 146" fill="none" stroke="var(--success)" stroke-width="1.6" stroke-linecap="round" opacity="0" />
        </g>

        <!-- Standing Front-View Legs (Femur 40 > Tibia 32, Ratio 1.25:1) -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-l-thigh" d="" />
          <path id="${uid}-l-shin" d="" />
          <path id="${uid}-r-thigh" d="" />
          <path id="${uid}-r-shin" d="" />
          <ellipse cx="111" cy="221" rx="7.5" ry="3.4" />
          <ellipse cx="141" cy="221" rx="7.5" ry="3.4" />
        </g>
        <circle cx="112" cy="186" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.72" />
        <circle cx="140" cy="186" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.72" />

        <!-- Torso & Head (Rock-Solid Upright Posture) -->
        <g fill="var(--foreground)" opacity="0.9">
          <path d="M 98 84 Q 126 76 154 84 Q 156 106 146 146 L 106 146 Q 96 106 98 84 Z" />
          <rect x="120" y="64" width="12" height="15" rx="5" />
          <circle cx="126" cy="52" r="14" />
        </g>

        <!-- Inactive Left Arm Relaxed at Side -->
        <g fill="var(--foreground)" opacity="0.34">
          <path id="${uid}-in-upper" d="" />
          <path id="${uid}-in-fore" d="" />
          <circle cx="88" cy="154" r="4" />
        </g>

        <!-- Small Folded Towel Between Ribs & Affected Elbow -->
        <ellipse cx="152" cy="124" rx="6.5" ry="9.5" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.4" opacity="0.92" />

        <!-- Rotator Cuff / Infraspinatus Isometric Activation Glow -->
        <circle id="${uid}-cuff-glow" cx="154" cy="86" r="24" fill="url(#${uid}-glow)" opacity="0.15" />
        <circle id="${uid}-cuff-sglow" cx="154" cy="86" r="24" fill="url(#${uid}-success-glow)" opacity="0" />

        <!-- Affected Right Arm (STATIONARY — Zero Joint Movement!) -->
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <rect x="191" y="122" width="8.5" height="12" rx="4" fill="var(--primary)" />
        <circle cx="154" cy="86" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle cx="162" cy="126" r="4.0" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
      `;
    },
    init(ctx) {
      const uid = ctx.uid;
      // Static upright standing posture (zero joint motion in isometric exercise)
      ctx.setLimb(ctx.$(`#${uid}-l-thigh`), 114, 146, 112, 186, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-l-shin`), 112, 186, 111, 218, 5.6, 4.0);
      ctx.setLimb(ctx.$(`#${uid}-r-thigh`), 138, 146, 140, 186, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-r-shin`), 140, 186, 141, 218, 5.6, 4.0);

      // Inactive left arm (humerus 39 > forearm 31, ratio 1.26:1)
      ctx.setLimb(ctx.$(`#${uid}-in-upper`), 98, 86, 90, 124, 6.0, 4.5);
      ctx.setLimb(ctx.$(`#${uid}-in-fore`), 90, 124, 88, 154, 4.4, 3.3);

      // Affected right arm locked against wall (humerus 41 > forearm 32, ratio 1.28:1)
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), 154, 86, 162, 126, 6.5, 4.8);
      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), 162, 126, 194, 128, 4.8, 3.6);

      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 1100,
        holdMs: resolveHoldMs(opts, 5000),
        returnMs: 1100,
        restMs: 1200,
        moveLabel: "1. Press Gently Into Wall",
        holdLabel: "2. Hold Isometric Press",
        returnLabel: "3. Ease Off Pressure",
        restLabel: "Relax Arm"
      });
      const p = c.p;

      // NO joint moves! Only force waves & rotator cuff muscle illumination animate
      const pulse = 0.5 + 0.5 * Math.sin(tMs * 0.008);
      const wave1 = p * (0.45 + 0.55 * Math.max(0, Math.sin(tMs * 0.009)));
      const wave2 = p * (0.45 + 0.55 * Math.max(0, Math.sin(tMs * 0.009 - 1.1)));
      const wave3 = p * (0.45 + 0.55 * Math.max(0, Math.sin(tMs * 0.009 - 2.2)));

      setOpacity(ctx.$(`#${uid}-w1`), wave1);
      setOpacity(ctx.$(`#${uid}-w2`), wave2);
      setOpacity(ctx.$(`#${uid}-w3`), wave3);
      setOpacity(ctx.$(`#${uid}-f-arr`), 0.16 + 0.8 * p);
      setOpacity(ctx.$(`#${uid}-f-ch`), 0.16 + 0.8 * p);

      setOpacity(ctx.$(`#${uid}-cuff-glow`), c.phase === "hold" ? 0.25 + 0.2 * pulse : 0.12 + 0.55 * p);
      setOpacity(ctx.$(`#${uid}-cuff-sglow`), c.phase === "hold" ? 0.55 + 0.3 * pulse : 0);

      const cueEl = ctx.$(`#${uid}-cue`);
      if (cueEl) {
        cueEl.textContent = c.phase === "rest" ? "Relax · Keep wrist light on wall" : "Press gently · Don't move";
      }

      return formatState(c, "Press");
    }
  });

  // =========================================================================
  // 9. RESISTANCE BAND EXTERNAL ROTATION (Front View — Anchored Band)
  // =========================================================================
  E.register("shoulder_band_external_rotation", {
    markup(uid) {
      return `
        <!-- Floor & Left Door Anchor / Doorknob -->
        <line x1="18" y1="224" x2="262" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.56">
          <rect x="20" y="34" width="14" height="190" rx="2" fill="var(--muted-foreground)" opacity="0.55" />
          <line x1="34" y1="34" x2="34" y2="224" stroke="var(--muted-foreground)" stroke-width="2.2" />
          <!-- Doorknob anchor at elbow height -->
          <rect x="34" y="125" width="7" height="6" rx="1.5" fill="var(--muted-foreground)" />
          <circle cx="43" cy="128" r="5" fill="var(--muted-foreground)" />
        </g>

        <!-- Motion Guides -->
        <g data-guides>
          <path d="M 176 154 Q 202 162 224 148" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.8" />
          <path d="${chevronPath(226, 146, -0.58, 5.5)}" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
          <text x="150" y="26" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Rotate outward against band</text>
          <text x="206" y="176" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Pin towel</text>
        </g>

        <!-- Standing Legs (Femur 40 > Tibia 32, Ratio 1.25:1) -->
        <g fill="var(--foreground)" opacity="0.86">
          <path id="${uid}-l-thigh" d="" />
          <path id="${uid}-l-shin" d="" />
          <path id="${uid}-r-thigh" d="" />
          <path id="${uid}-r-shin" d="" />
          <ellipse cx="133" cy="221" rx="7.5" ry="3.4" />
          <ellipse cx="163" cy="221" rx="7.5" ry="3.4" />
        </g>
        <circle cx="134" cy="186" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.72" />
        <circle cx="162" cy="186" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.72" />

        <!-- Torso & Head -->
        <g fill="var(--foreground)" opacity="0.9">
          <path d="M 120 84 Q 148 76 176 84 Q 178 106 168 146 L 128 146 Q 118 106 120 84 Z" />
          <rect x="142" y="64" width="12" height="15" rx="5" />
          <circle cx="148" cy="52" r="14" />
        </g>

        <!-- Inactive Left Arm Relaxed at Side -->
        <g fill="var(--foreground)" opacity="0.32">
          <path id="${uid}-in-upper" d="" />
          <path id="${uid}-in-fore" d="" />
          <circle cx="110" cy="154" r="4" />
        </g>

        <!-- Rolled Towel Tucked Between Ribs & Affected Elbow -->
        <ellipse cx="174" cy="126" rx="6.5" ry="9.5" fill="var(--border)" stroke="var(--muted-foreground)" stroke-width="1.4" opacity="0.92" />

        <!-- Elastic Resistance Band (Crossing Front of Waist — High-Contrast Amber/Gold) -->
        <path id="${uid}-band-glow" d="M 43 128 Q 110 136 176 136" fill="none" stroke="var(--warning)" stroke-width="8" stroke-linecap="round" opacity="0.12" />
        <path id="${uid}-band" d="M 43 128 Q 110 136 176 136" fill="none" stroke="var(--warning)" stroke-width="4" stroke-linecap="round" />

        <!-- Affected Right Arm (Active External Rotation) -->
        <circle id="${uid}-glow" cx="176" cy="86" r="22" fill="url(#${uid}-glow)" opacity="0.2" />
        <circle id="${uid}-sglow" cx="176" cy="86" r="22" fill="url(#${uid}-success-glow)" opacity="0" />
        <path id="${uid}-arm-upper" d="" fill="var(--primary)" />
        <path id="${uid}-arm-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-hand" cx="176" cy="136" r="4.8" fill="var(--primary)" />
        <circle cx="176" cy="86" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle cx="184" cy="128" r="4.0" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
      `;
    },
    init(ctx) {
      const uid = ctx.uid;
      // Standing legs (femur 40 > tibia 32)
      ctx.setLimb(ctx.$(`#${uid}-l-thigh`), 136, 146, 134, 186, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-l-shin`), 134, 186, 133, 218, 5.6, 4.0);
      ctx.setLimb(ctx.$(`#${uid}-r-thigh`), 160, 146, 162, 186, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-r-shin`), 162, 186, 163, 218, 5.6, 4.0);

      // Inactive left arm
      ctx.setLimb(ctx.$(`#${uid}-in-upper`), 120, 86, 112, 124, 6.0, 4.5);
      ctx.setLimb(ctx.$(`#${uid}-in-fore`), 112, 124, 110, 154, 4.4, 3.3);

      // Affected pinned upper arm (humerus 42.7px)
      ctx.setLimb(ctx.$(`#${uid}-arm-upper`), 176, 86, 184, 128, 6.5, 4.8);

      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2000,
        holdMs: resolveHoldMs(opts, 2500),
        returnMs: 2200,
        restMs: 900,
        moveLabel: "1. Pull Band Outward",
        holdLabel: "2. Pause Under Control",
        returnLabel: "3. Return Slowly",
        restLabel: "Relax Shoulder"
      });
      const p = c.p;

      // Forearm (L2=34, ratio 1.26:1) rotates smoothly outward around pinned elbow (184, 128)
      const ex = 184, ey = 128;
      const phi = ctx.lerp(-14, 68, p) * (Math.PI / 180);
      const handX = ex + Math.sin(phi) * 35;
      const handY = ey + 5 + Math.cos(phi) * 4.5;

      ctx.setLimb(ctx.$(`#${uid}-arm-fore`), ex, ey, handX, handY, 4.8, 3.5);
      setPos(ctx.$(`#${uid}-hand`), handX, handY);

      // Elastic band stretches taut from doorknob (43, 128) to active hand
      const midX = (43 + handX) * 0.5;
      const sag = (1 - p) * 6.5;
      const midY = (128 + handY) * 0.5 + sag;
      const bandD = `M 43.0 128.0 Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${handX.toFixed(1)} ${handY.toFixed(1)}`;
      const bandEl = ctx.$(`#${uid}-band`);
      const bandGlow = ctx.$(`#${uid}-band-glow`);
      if (bandEl) {
        bandEl.setAttribute("d", bandD);
        bandEl.setAttribute("stroke-width", (3.6 + 1.4 * p).toFixed(1));
        bandEl.setAttribute("stroke", "var(--warning)");
      }
      if (bandGlow) {
        bandGlow.setAttribute("d", bandD);
        setOpacity(bandGlow, 0.08 + 0.24 * p);
      }

      setOpacity(ctx.$(`#${uid}-glow`), c.phase === "hold" ? 0.16 : 0.18 + 0.56 * p);
      setOpacity(ctx.$(`#${uid}-sglow`), c.phase === "hold" ? 0.72 : 0);

      return formatState(c, "Pull Out");
    }
  });

  // =========================================================================
  // 10. DOORWAY CHEST STRETCH (Front View — Standing Inside Doorframe)
  // =========================================================================
  E.register("shoulder_doorway_pec_stretch", {
    markup(uid) {
      return `
        <!-- Architectural Doorframe & Floor Threshold -->
        <line x1="20" y1="224" x2="260" y2="224" stroke="var(--border)" stroke-width="2" stroke-linecap="round" />
        <g opacity="0.54">
          <!-- Top header beam -->
          <rect x="34" y="18" width="212" height="14" rx="2.5" fill="var(--muted-foreground)" />
          <!-- Left & right vertical door jambs -->
          <rect x="40" y="32" width="16" height="192" rx="1.5" fill="var(--muted-foreground)" />
          <rect x="224" y="32" width="16" height="192" rx="1.5" fill="var(--muted-foreground)" />
          <!-- Subtle inner depth trim -->
          <line x1="56" y1="32" x2="56" y2="224" stroke="var(--border)" stroke-width="1.5" />
          <line x1="224" y1="32" x2="224" y2="224" stroke="var(--border)" stroke-width="1.5" />
        </g>

        <!-- Motion Guides -->
        <g data-guides>
          <text x="140" y="48" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-weight="600">Lean gently forward</text>
          <text x="140" y="240" text-anchor="middle" fill="var(--muted-foreground)" font-size="12">Open chest · Breathe slowly</text>
        </g>

        <!-- Goalpost Forearms Anchored Flat on Both Sides of Doorframe -->
        <path id="${uid}-l-fore" d="" fill="var(--primary)" />
        <path id="${uid}-r-fore" d="" fill="var(--primary)" />
        <circle id="${uid}-l-hand" cx="60" cy="74" r="4.5" fill="var(--primary)" />
        <circle id="${uid}-r-hand" cx="220" cy="74" r="4.5" fill="var(--primary)" />

        <!-- Upper Arms Connecting Shoulders to Anchored Elbows -->
        <path id="${uid}-l-upper" d="" fill="var(--primary)" />
        <path id="${uid}-r-upper" d="" fill="var(--primary)" />
        <circle id="${uid}-l-el" cx="64" cy="108" r="4.0" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        <circle id="${uid}-r-el" cx="216" cy="108" r="4.0" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />

        <!-- Person Group (Subtle Forward Lean Scale Cue Through Doorway) -->
        <g id="${uid}-body" transform="translate(140 132) scale(1) translate(-140 -132)">
          <!-- Standing Legs (Femur 41 > Tibia 32, Ratio 1.28:1) -->
          <g fill="var(--foreground)" opacity="0.84">
            <path id="${uid}-l-thigh" d="" />
            <path id="${uid}-l-shin" d="" />
            <path id="${uid}-r-thigh" d="" />
            <path id="${uid}-r-shin" d="" />
            <ellipse id="${uid}-l-foot" cx="123" cy="221" rx="7.5" ry="3.4" />
            <ellipse id="${uid}-r-foot" cx="157" cy="222" rx="8.0" ry="3.6" />
          </g>
          <circle cx="125" cy="188" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.7" />
          <circle cx="155" cy="189" r="3.4" fill="var(--card)" stroke="var(--foreground)" stroke-width="1.6" opacity="0.7" />

          <!-- Torso & Head -->
          <g fill="var(--foreground)" opacity="0.9">
            <path d="M 108 94 Q 140 85 172 94 Q 174 116 162 150 L 118 150 Q 106 116 108 94 Z" />
            <rect x="134" y="74" width="12" height="15" rx="5" />
            <circle cx="140" cy="63" r="13.5" />
          </g>

          <!-- Pectoral Stretch Glows & Sculpted Chest Bands -->
          <ellipse id="${uid}-pec-glow" cx="140" cy="106" rx="34" ry="14" fill="url(#${uid}-glow)" opacity="0.18" />
          <ellipse id="${uid}-pec-sglow" cx="140" cy="106" rx="36" ry="16" fill="url(#${uid}-success-glow)" opacity="0" />
          <path id="${uid}-pec-l" d="M 137 104 Q 124 98 110 98" fill="none" stroke="var(--primary)" stroke-width="3.6" stroke-linecap="round" opacity="0.35" />
          <path id="${uid}-pec-r" d="M 143 104 Q 156 98 170 98" fill="none" stroke="var(--primary)" stroke-width="3.6" stroke-linecap="round" opacity="0.35" />

          <!-- Outward Chest-Opening Guide Arrows -->
          <g data-guides>
            <path id="${uid}-open-l" d="M 134 114 Q 122 114 111 108" fill="none" stroke="var(--success)" stroke-width="2" stroke-linecap="round" opacity="0.3" />
            <path id="${uid}-open-cl" d="${chevronPath(109, 107, -2.65, 5)}" fill="none" stroke="var(--success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.3" />
            <path id="${uid}-open-r" d="M 146 114 Q 158 114 169 108" fill="none" stroke="var(--success)" stroke-width="2" stroke-linecap="round" opacity="0.3" />
            <path id="${uid}-open-cr" d="${chevronPath(171, 107, -0.49, 5)}" fill="none" stroke="var(--success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.3" />
          </g>

          <circle id="${uid}-l-sh" cx="108" cy="98" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
          <circle id="${uid}-r-sh" cx="172" cy="98" r="4.4" fill="var(--card)" stroke="var(--primary)" stroke-width="2.2" />
        </g>
      `;
    },
    init(ctx) {
      const uid = ctx.uid;
      // Forearms anchored flat on doorframe (L2 = 34.2px)
      ctx.setLimb(ctx.$(`#${uid}-l-fore`), 64, 108, 60, 74, 4.8, 3.6);
      ctx.setLimb(ctx.$(`#${uid}-r-fore`), 216, 108, 220, 74, 4.8, 3.6);

      // Standing legs inside doorway (femur 41 > tibia 32, ratio 1.28:1)
      ctx.setLimb(ctx.$(`#${uid}-l-thigh`), 126, 148, 125, 188, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-l-shin`), 125, 188, 123, 219, 5.6, 4.0);
      ctx.setLimb(ctx.$(`#${uid}-r-thigh`), 154, 148, 155, 189, 8.2, 6.0);
      ctx.setLimb(ctx.$(`#${uid}-r-shin`), 155, 189, 157, 220, 5.6, 4.0);

      this.update(ctx, 0, {});
    },
    update(ctx, tMs, opts) {
      const uid = ctx.uid;
      const c = ctx.repCycle(tMs, {
        moveMs: 2200,
        holdMs: resolveHoldMs(opts, 4000),
        returnMs: 2200,
        restMs: 1000,
        moveLabel: "1. Step & Lean Forward",
        holdLabel: "2. Hold Open Chest Stretch",
        returnLabel: "3. Ease Back Upright",
        restLabel: "Relax Arms"
      });
      const p = c.p;

      // Subtle forward-through-doorway perspective expansion (scale 1.0 -> 1.075, gentle chest drop +2px)
      const sc = 1 + 0.075 * p;
      const dy = 2.5 * p;
      const bodyEl = ctx.$(`#${uid}-body`);
      if (bodyEl) {
        bodyEl.setAttribute(
          "transform",
          `translate(140 ${(132 + dy).toFixed(1)}) scale(${sc.toFixed(3)}) translate(-140 -132)`
        );
      }

      // Compute transformed world coordinates of shoulders so upper arms stay cleanly locked to anchored elbows!
      const lShWorldX = 140 + (108 - 140) * sc;
      const lShWorldY = 132 + dy + (98 - 132) * sc;
      const rShWorldX = 140 + (172 - 140) * sc;
      const rShWorldY = 132 + dy + (98 - 132) * sc;

      // Upper arms connect transformed shoulders cleanly to doorframe-anchored elbows (64,108) & (216,108)
      ctx.setLimb(ctx.$(`#${uid}-l-upper`), lShWorldX, lShWorldY, 64, 108, 6.5, 4.8);
      ctx.setLimb(ctx.$(`#${uid}-r-upper`), rShWorldX, rShWorldY, 216, 108, 6.5, 4.8);

      // Pectoral stretch illumination & chest-opening cue arrows
      const pecOp = 0.25 + 0.72 * p;
      const pecStroke = c.phase === "hold" ? "var(--success)" : "var(--primary)";
      const pecL = ctx.$(`#${uid}-pec-l`);
      const pecR = ctx.$(`#${uid}-pec-r`);
      if (pecL) {
        pecL.setAttribute("stroke", pecStroke);
        setOpacity(pecL, pecOp);
      }
      if (pecR) {
        pecR.setAttribute("stroke", pecStroke);
        setOpacity(pecR, pecOp);
      }

      setOpacity(ctx.$(`#${uid}-pec-glow`), c.phase === "hold" ? 0.2 : 0.15 + 0.58 * p);
      setOpacity(ctx.$(`#${uid}-pec-sglow`), c.phase === "hold" ? 0.78 : 0.12 * p);

      const openOp = 0.2 + 0.75 * p;
      setOpacity(ctx.$(`#${uid}-open-l`), openOp);
      setOpacity(ctx.$(`#${uid}-open-cl`), openOp);
      setOpacity(ctx.$(`#${uid}-open-r`), openOp);
      setOpacity(ctx.$(`#${uid}-open-cr`), openOp);

      return formatState(c, "Open Chest");
    }
  });
})();
