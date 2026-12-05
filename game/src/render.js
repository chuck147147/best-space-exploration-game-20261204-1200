import { rankFor } from "./survey.js";
const $ = (s) => document.querySelector(s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function createRenderer(state) {
  const canvas = $("#world"),
    ctx = canvas.getContext("2d"),
    mini = $("#minimap").getContext("2d");
  const overlay = $("#screen-overlay");
  const textures = {};
  for (const id of [
    "voss", "cinder", "thale", "haven", "kargath", "mire",
    "halcyon", "derelict", "monolith", "nebula",
  ]) {
    const image = new Image();
    image.src = `assets/${id}.jpg`;
    textures[id] = image;
  }
  function screenCard() {
    if (state.mode === "start") {
      overlay.className = "overlay";
      overlay.innerHTML = `<div class="title-card"><div class="eyebrow">KESTREL FIELD BRIEFING / VIRELLE REACH</div><h2>STAR<span>SEED</span> DRIFT</h2><div class="subtitle">A SIX-MINUTE SURVEY OF THE UNKNOWN</div><div class="briefing"><strong>MISSION</strong> Survey the far green world Haven before the window closes. Every world banks science.<br><strong>FLIGHT</strong> A / D rotate · W thrust · S retro-brake. Your skiff drifts; plot courses by clicking a site.<br><strong>SCAN</strong> SPACE or SCAN reveals nearby signatures (2 fuel, 4 sec cooldown). Hold E near an identified site while slow for 4 seconds.<br><strong>FUEL</strong> Hold R for 5 seconds at a relay. Halcyon gas bands slowly refill you. Derelict reveals a shortcut gate.</div><button id="start-game" class="start-button">BEGIN SURVEY &nbsp; →</button><div class="tip">Seed ${state.seed} · Your discoveries change the route.</div></div>`;
      $("#start-game").onclick = () => {
        overlay.className = "overlay hidden";
        state.mode = "play";
      };
    } else if (state.ended) {
      overlay.className = "overlay";
      const ok = state.endReason === "victory";
      overlay.innerHTML = `<div class="end-card"><div class="eyebrow">VIRELLE REACH / MISSION ${ok ? "COMPLETE" : "WINDOW CLOSED"}</div><h2>${ok ? "HAVEN, AT LAST" : "SURVEY WINDOW CLOSED"}</h2><div class="final-score">${String(state.science).padStart(3, "0")}<small>SCIENCE BANKED</small></div><div class="rank">${rankFor(state.science)}</div><div class="result-grid"><div>SITES SURVEYED<b>${state.sector.sites.filter((s) => s.surveyed).length} / 11</b></div><div>DISCOVERIES<b>${state.discoveryCount}</b></div><div>FUEL LEFT<b>${Math.floor(state.ship.fuel)}</b></div><div>ORE<b>${state.resources.ORE}</b></div><div>DATA<b>${state.resources.DATA}</b></div><div>BIO<b>${state.resources.BIO}</b></div></div><p>${state.log
        .slice(0, 3)
        .map((x) => `${x.time} ${x.title}`)
        .join(
          " · ",
        )}</p><button id="again" class="again-button">PLAY AGAIN</button></div>`;
      $("#again").onclick = () =>
        (location.href = location.pathname + "?seed=" + state.seed);
    }
  }
  function drawPlanet(s, x, y, scale, time) {
    const r = s.r * scale;
    if (r < 2) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = s.color;
    ctx.shadowBlur = s.kind === "goal" ? 28 : 14;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.clip();
    const texture = textures[s.id];
    if (texture?.complete && texture.naturalWidth > 0) {
      ctx.drawImage(texture, -r, -r, r * 2, r * 2);
      const limb = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 0.92);
      limb.addColorStop(0, "rgba(2,4,16,0)");
      limb.addColorStop(1, "rgba(2,4,16,0.38)");
      ctx.fillStyle = limb;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = s.color + "88";
      ctx.lineWidth = Math.max(0.7, 1.2 * scale);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.915, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.id === "cinder") {
      ctx.fillStyle = "#c74e42";
      for (let i = -2; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(
          i * r * 0.38,
          Math.sin(time + i) * r * 0.14,
          r * 0.21,
          r * 0.56,
          0.35,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.strokeStyle = "#ffbe6d";
      ctx.lineWidth = r * 0.045;
      ctx.beginPath();
      ctx.arc(r * 0.15, -r * 0.18, r * 0.62, 0.1, 1.8);
      ctx.stroke();
    } else if (s.id === "thale" || s.id === "haven") {
      ctx.fillStyle = s.id === "haven" ? "#238f72" : "#216e9a";
      ctx.fillRect(-r, -r, r * 2, r * 2);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? "#71d78c" : "#b3db79";
        ctx.beginPath();
        ctx.ellipse(
          Math.sin(i * 5.1) * r * 0.66,
          Math.cos(i * 4.3) * r * 0.65,
          r * 0.28,
          r * 0.15,
          i,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    } else if (s.id === "voss") {
      ctx.fillStyle = "#d8f5ef";
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = "#78b6cc";
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.sin(i * 3) * r * 0.62,
          Math.cos(i * 5) * r * 0.62,
          r * (0.1 + (i % 3) * 0.035),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    } else if (s.id === "halcyon") {
      for (let i = -3; i < 4; i++) {
        ctx.fillStyle = i % 2 ? "#e2b98a" : "#a96d67";
        ctx.fillRect(-r, -r + i * r * 0.33, r * 2, r * 0.16);
      }
    } else if (s.id === "mire") {
      for (let i = 0; i < 11; i++) {
        ctx.fillStyle = i % 2 ? "#516e49" : "#b5b958";
        ctx.beginPath();
        ctx.arc(
          Math.sin(i * 5) * r * 0.7,
          Math.cos(i * 8) * r * 0.7,
          r * 0.17,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    } else {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? "#744e3d" : "#f1c27a";
        ctx.beginPath();
        ctx.arc(
          Math.sin(i * 8) * r * 0.7,
          Math.cos(i * 3) * r * 0.6,
          r * 0.09,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    ctx.restore();
    if (s.kind === "giant") {
      ctx.strokeStyle = "#e0bd8d99";
      ctx.lineWidth = 4 * scale;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r * 0.35, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (s.kind === "anomaly" || s.kind === "gate") {
      ctx.rotate(time * 0.15);
      ctx.strokeStyle = s.color + "aa";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r * 0.65, 0.25, 0, Math.PI * 2);
      ctx.stroke();
      if (s.kind === "gate") {
        ctx.strokeStyle = "#ffe2a4";
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.1, r * 1.65, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (s.kind === "station") {
      ctx.strokeStyle = "#7eede6";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(-r * 1.7, 0);
      ctx.lineTo(r * 1.7, 0);
      ctx.moveTo(0, -r * 1.7);
      ctx.lineTo(0, r * 1.7);
      ctx.stroke();
    }
    ctx.restore();
    if (s.discovered || s.kind === "station") {
      ctx.font = `600 ${Math.max(9, 11 * scale)}px system-ui`;
      ctx.textAlign = "center";
      ctx.fillStyle = s.surveyed ? "#87aa9f" : "#d8e9f3";
      ctx.fillText(
        s.name + (s.surveyed ? " · DONE" : ""),
        x,
        y + r + 15 * scale,
      );
    }
    if (
      state.scanShow > 0 &&
      s.discovered &&
      !s.surveyed &&
      s.kind !== "station"
    ) {
      ctx.font = `700 10px system-ui`;
      ctx.fillStyle = "#c1fff4";
      ctx.textAlign = "center";
      ctx.fillText(`${s.type}  ·  ${s.value} SCI`, x, y + r + 29);
    }
  }
  function paintWorld() {
    let w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const nebula = textures.nebula;
    if (nebula?.complete && nebula.naturalWidth > 0) {
      const imageAspect = nebula.naturalWidth / nebula.naturalHeight;
      const viewAspect = w / h;
      const sourceW = imageAspect > viewAspect ? nebula.naturalHeight * viewAspect : nebula.naturalWidth;
      const sourceH = sourceW / viewAspect;
      const maxX = nebula.naturalWidth - sourceW;
      const maxY = nebula.naturalHeight - sourceH;
      const sourceX = maxX * (state.camera.x / 1120) * 0.72;
      const sourceY = maxY * (state.camera.y / 980) * 0.72;
      ctx.drawImage(nebula, sourceX, sourceY, sourceW, sourceH, 0, 0, w, h);
    } else {
      let g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#11142b");
      g.addColorStop(0.48, "#081329");
      g.addColorStop(1, "#101129");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (const n of state.sector.nebula) {
        const x = n.x - state.camera.x * 0.72,
          y = n.y - state.camera.y * 0.72,
          grad = ctx.createRadialGradient(x, y, 0, x, y, n.r);
        grad.addColorStop(0, `hsla(${n.hue},75%,55%,${n.alpha})`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(x - n.r, y - n.r, n.r * 2, n.r * 2);
      }
    }
    for (const s of state.sector.stars) {
      const x = (s.x - state.camera.x * 0.18 + w) % w,
        y = (s.y - state.camera.y * 0.18 + h) % h;
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.blue ? "#8ad9f2" : "#f4ebda";
      ctx.fillRect(x, y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    for (const s of state.sector.sites) {
      if (s.hidden || (!s.discovered && s.kind !== "station")) continue;
      drawPlanet(
        s,
        s.x - state.camera.x,
        s.y - state.camera.y,
        1,
        state.elapsed,
      );
    }
    if (state.ship.route) {
      const target = state.sector.sites.find((s) => s.id === state.ship.route);
      if (target) {
        ctx.strokeStyle = "#7be8deaa";
        ctx.setLineDash([5, 8]);
        ctx.beginPath();
        ctx.moveTo(
          state.ship.x - state.camera.x,
          state.ship.y - state.camera.y,
        );
        ctx.lineTo(target.x - state.camera.x, target.y - state.camera.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    const sx = state.ship.x - state.camera.x,
      sy = state.ship.y - state.camera.y;
    if (state.ship.burning) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(state.ship.a);
      const flame = 22 + 5 * Math.sin(state.elapsed * 15);
      const fg = ctx.createLinearGradient(-12, 0, -flame, 0);
      fg.addColorStop(0, "#fff4a7");
      fg.addColorStop(1, "#ff7546");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-flame, 0);
      ctx.lineTo(-10, 4);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(state.ship.a);
    ctx.shadowColor = "#61e1de";
    ctx.shadowBlur = 17;
    const hull = ctx.createLinearGradient(0, -9, 0, 9);
    hull.addColorStop(0, "#eaf7f5");
    hull.addColorStop(1, "#57b8ae");
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(-10, -9);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#eca95d";
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-7, 4);
    ctx.fill();
    ctx.restore();
    if (state.pulse) {
      ctx.strokeStyle = `rgba(87,242,227,${Math.max(0, state.pulse.life)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        state.pulse.x - state.camera.x,
        state.pulse.y - state.camera.y,
        state.pulse.r,
        0,
        7,
      );
      ctx.stroke();
    }
    if (state.scanShow > 0) {
      ctx.fillStyle = "rgba(60,225,211,.1)";
      ctx.fillRect(0, 0, w, h);
      state.scanShow -= 1 / 60;
    }
    if (state.discoveryFlash > 0) {
      ctx.fillStyle = `rgba(255,190,80,${state.discoveryFlash * 0.22})`;
      ctx.fillRect(0, 0, w, h);
      state.discoveryFlash -= 1 / 60;
    }
  }
  function paintMini() {
    const w = 190,
      h = 124;
    mini.clearRect(0, 0, w, h);
    mini.fillStyle = "#0b1627";
    mini.fillRect(0, 0, w, h);
    mini.strokeStyle = "#243950";
    mini.strokeRect(0.5, 0.5, w - 1, h - 1);
    for (const s of state.sector.sites) {
      if (s.hidden || (!s.discovered && s.kind !== "station")) continue;
      mini.fillStyle = s.surveyed
        ? "#899d98"
        : s.kind === "anomaly"
          ? "#ffc86b"
          : s.kind === "station"
            ? "#69deda"
            : s.kind === "goal"
              ? "#85e69f"
              : "#65c9d3";
      mini.beginPath();
      mini.arc(
        (s.x / 2400) * w,
        (s.y / 1700) * h,
        s.kind === "goal" ? 3 : 2,
        0,
        7,
      );
      mini.fill();
    }
    mini.fillStyle = "#fff";
    mini.beginPath();
    mini.arc((state.ship.x / 2400) * w, (state.ship.y / 1700) * h, 3, 0, 7);
    mini.fill();
    mini.strokeStyle = "#ffffff66";
    mini.strokeRect(
      (state.camera.x / 2400) * w,
      (state.camera.y / 1700) * h,
      (1280 / 2400) * w,
      (720 / 1700) * h,
    );
  }
  function updateHud() {
    const left = Math.max(0, Math.ceil(state.timeLeft));
    $("#clock").textContent =
      `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    $("#fuel-num").textContent = Math.floor(state.ship.fuel);
    $("#fuel-bar").style.width = `${state.ship.fuel}%`;
    $("#fuel-note").textContent =
      state.ship.fuel < 20 ? "RESERVE CRITICAL" : "RESERVE NOMINAL";
    $("#science").textContent = String(state.science).padStart(3, "0");
    for (const k of ["ORE", "DATA", "BIO"])
      $("#" + k.toLowerCase()).textContent = String(
        state.resources[k],
      ).padStart(2, "0");
    const count = state.sector.sites.filter((s) => s.surveyed).length;
    $("#objective").textContent = `Survey Haven — ${count} sites charted`;
    $("#map-count").textContent = `${count} / 11`;
    $("#log").innerHTML =
      state.log
        .slice(0, 5)
        .map(
          (e) =>
            `<div class="log-entry"><b>${e.time} — ${e.title}</b><i>${e.detail}</i></div>`,
        )
        .join("") || '<div class="empty-log">Awaiting first contact…</div>';
    const t = $("#toast");
    if (state.toast && state.toastUntil > state.elapsed) {
      t.textContent = state.toast;
      t.classList.add("show");
    } else t.classList.remove("show");
    const near = state.surveyTarget;
    if (near)
      $("#survey-hint").textContent =
        `SURVEYING ${near.name.toUpperCase()} · ${Math.floor((state.surveyProgress / 4) * 100)}%`;
    else if (state.refuelProgress)
      $("#survey-hint").textContent =
        `REFUELING · ${Math.floor((state.refuelProgress / 5) * 100)}%`;
    else $("#survey-hint").textContent = "";
    if (state.mode === "start" || state.ended) screenCard();
    else overlay.className = "overlay hidden";
  }
  const renderer = {
    draw() {
      state.camera.x = clamp(state.ship.x - 640, 0, 1120);
      state.camera.y = clamp(state.ship.y - 360, 0, 980);
      paintWorld();
      paintMini();
      updateHud();
    },
    screenCard,
  };
  // Shot mode draws a single frame (see main.js), which can run before the
  // painted textures finish loading; repaint once each texture arrives so
  // showcase screenshots show the real art instead of the flat fallbacks.
  if (new URLSearchParams(location.search).has("shot")) {
    for (const image of Object.values(textures)) {
      if (!image.complete)
        image.addEventListener("load", () => renderer.draw());
    }
    setTimeout(() => renderer.draw(), 900);
  }
  return renderer;
}
