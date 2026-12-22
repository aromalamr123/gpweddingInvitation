const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector) => document.querySelector(selector);

/* ---------- Arch: drawn to fit any screen ---------- */

// Right half of the opening, in units where the half-width is 224.
const ARCH_POINTS = [
  [0, 0], [12, 32], [50, 42], [86, 67], [112, 58], [150, 74], [162, 115],
  [188, 112], [216, 142], [202, 181], [205, 205], [204, 234], [224, 248],
];
const ARCH_UNIT = 224;

function archPath(cx, top, halfWidth, bottom, grow = 0) {
  const k = halfWidth / ARCH_UNIT;
  const side = (sign) => ARCH_POINTS.map(([x, y]) => {
    const reach = x === 0 ? 0 : 1;
    return [cx + sign * (x * k + grow * reach), top + y * k - grow * (reach ? 0.6 : 1.7)];
  });
  const text = (points) => points.map((point) => point.map((n) => n.toFixed(1)).join(" "));
  const right = text(side(1));
  const left = text(side(-1)).reverse();
  const curve = (p) => `C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[6]}C${p[7]} ${p[8]} ${p[9]}C${p[10]} ${p[11]} ${p[12]}`;
  const x = (cx + halfWidth + grow).toFixed(1);
  const x2 = (cx - halfWidth - grow).toFixed(1);
  return `M${right[0]}${curve(right)}V${bottom}H${x2}V${left[0].split(" ")[1]}${curve(left)}Z`;
}

const moulding = (cx, top, halfWidth, bottom, unit) => `
  <path d="${archPath(cx, top, halfWidth, bottom, 9 * unit)}" fill="none" stroke="#fffaf0" stroke-width="${16 * unit}"/>
  <path d="${archPath(cx, top, halfWidth, bottom, 13 * unit)}" fill="none" stroke="#d8bb91" stroke-width="${1.4 * unit}"/>
  <path d="${archPath(cx, top, halfWidth, bottom, 4 * unit)}" fill="none" stroke="#a87b42" stroke-width="${10 * unit}"/>
  <path d="${archPath(cx, top, halfWidth, bottom, 5 * unit)}" fill="none" stroke="#dfbd86" stroke-width="${6.5 * unit}"/>
  <path d="${archPath(cx, top, halfWidth, bottom, 7 * unit)}" fill="none" stroke="#f3dcb0" stroke-width="${1.6 * unit}"/>`;

const gate = $("#welcome");
const wall = $("#wall");

function drawWall() {
  const width = gate.clientWidth;
  const height = gate.clientHeight;
  const halfWidth = Math.min(width * 0.415, height * 0.36, 330);
  const unit = halfWidth / ARCH_UNIT;
  const cx = width / 2;
  const apex = Math.max(34, height * 0.07);
  const floor = height * 0.9;
  const spring = apex + 248 * unit;
  gate.style.setProperty("--hw", `${halfWidth}px`);
  gate.style.setProperty("--apex", `${apex}px`);

  const pillar = (sign) => {
    const near = cx + sign * (halfWidth + 20 * unit);
    const wide = 46 * unit;
    const x = sign > 0 ? near : near - wide;
    const slab = (y, h, extra) => `<rect x="${x - extra}" y="${y}" width="${wide + extra * 2}" height="${h}" rx="${2 * unit}" fill="#f7ebdb" stroke="#d3b68c"/>`;
    return `<rect x="${x}" y="${spring}" width="${wide}" height="${floor - spring}" fill="#f4e6d4" stroke="#d3b68c"/>
      <rect x="${x + 9 * unit}" y="${spring + 44 * unit}" width="${wide - 18 * unit}" height="${Math.max(0, floor - spring - 96 * unit)}" fill="url(#carving)" stroke="#d3b68c"/>
      ${slab(spring - 4, 14 * unit, 6 * unit)}${slab(spring + 14 * unit, 9 * unit, 2 * unit)}${slab(floor - 34 * unit, 12 * unit, 2 * unit)}${slab(floor - 22 * unit, 22 * unit, 7 * unit)}`;
  };

  wall.setAttribute("viewBox", `0 0 ${width} ${height}`);
  wall.innerHTML = `
    <defs>
      <linearGradient id="wallShade" x1="0" x2="1"><stop stop-color="#e3cdb0"/><stop offset=".3" stop-color="#f1e2cf"/><stop offset=".7" stop-color="#f1e2cf"/><stop offset="1" stop-color="#e3cdb0"/></linearGradient>
      <pattern id="carving" width="44" height="60" patternUnits="userSpaceOnUse"><g fill="none" stroke="#cfae80" stroke-width="1.2" stroke-opacity=".62"><path d="M22 30c-8-7-8-17 0-27 8 10 8 20 0 27zM22 30C12 29 7 22 7 14c8 1 14 7 15 16zM22 30c10-1 15-8 15-16-8 1-14 7-15 16zM22 30v14c0 9-14 11-14 2 0-6 8-6 8-1M22 44c0 9 14 11 14 2 0-6-8-6-8-1M22 44v16M0 44c5 0 8 4 8 8M44 44c-5 0-8 4-8 8"/></g></pattern>
      <radialGradient id="kolamFade"><stop stop-color="#c39a5c"/><stop offset="1" stop-color="#d9bd90"/></radialGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${9 * unit}"/></filter>
      <clipPath id="inside"><path d="${archPath(cx, apex, halfWidth, floor)}"/></clipPath>
    </defs>
    <path d="${archPath(cx, apex, halfWidth, floor)}" fill="none" stroke="#7d5a26" stroke-opacity=".4" stroke-width="${22 * unit}" filter="url(#soft)" clip-path="url(#inside)"/>
    <path fill-rule="evenodd" d="M0 0H${width}V${floor}H0Z${archPath(cx, apex, halfWidth, floor)}" fill="url(#wallShade)"/>
    <path fill-rule="evenodd" d="M0 0H${width}V${floor}H0Z${archPath(cx, apex, halfWidth, floor, 16 * unit)}" fill="url(#carving)"/>
    ${pillar(-1)}${pillar(1)}
    ${moulding(cx, apex, halfWidth, floor + 40, unit)}
    <rect y="${floor}" width="${width}" height="${height - floor}" fill="#f7ecdd"/>
    <path d="M0 ${floor}H${width}" stroke="#cfae80" stroke-width="2"/><path d="M0 ${floor + 7}H${width}" stroke="#e3cba6"/>
    <g fill="none" stroke="url(#kolamFade)" stroke-width="1.6" transform="translate(${cx} ${floor + (height - floor) * 0.52}) scale(1 .26)">
      <circle r="${120 * unit}"/><circle r="${108 * unit}"/>
      ${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30}) scale(${unit})" d="M0 0C-26-30-26-66 0-104 26-66 26-30 0 0z"/>`).join("")}
    </g>`;
}
drawWall();
window.addEventListener("resize", drawWall);

$(".portrait-frame").innerHTML = moulding(0, 6, 224, 606, 1);

/* ---------- Lotus compass around the date ---------- */

const ring = (count, offset, draw) => Array.from({ length: count }, (_, i) => `<g transform="rotate(${offset + (i * 360) / count})">${draw}</g>`).join("");
$("#compass").innerHTML = `
  <g class="compass-turn">
    ${ring(16, 11.25, '<path d="M0-92C-34-118-30-152 0-184 30-152 34-118 0-92z" fill="url(#petalPink)" stroke="#c53a70" stroke-opacity=".5"/>')}
    ${ring(16, 0, '<path d="M0-84C-30-108-26-136 0-162 26-136 30-108 0-84z" fill="url(#petalPink)" stroke="#c53a70" stroke-opacity=".6"/>')}
  </g>
  ${ring(4, 45, '<path d="M0-166 9-112H0z" fill="#f6e2ab"/><path d="M0-166-9-112H0z" fill="#a87b36"/>')}
  ${ring(4, 0, '<path d="M0-176 13-108H0z" fill="#f6e2ab"/><path d="M0-176-13-108H0z" fill="#8a6228"/>')}
  <circle r="116" fill="#fffaf2" stroke="url(#brass)" stroke-width="7"/>
  <circle r="106" fill="none" stroke="#b98a45"/>
  <g stroke="#b98a45" stroke-width="1.4">${ring(72, 0, '<path d="M0-106v6"/>')}</g>
  <g fill="#7d1d47" font-family="Gotu, serif" font-size="21" text-anchor="middle"><text y="-179">N</text><text x="188" y="7">E</text><text y="194">S</text><text x="-188" y="7">W</text></g>`;

/* ---------- Turning the wheel opens the doors ---------- */

const wheel = $("#wheel");
const song = $("#invitationSong");
const OPEN_ANGLE = 110;
let turned = 0;
let lastAngle = null;
let dragged = false;
let opened = false;

const setTurn = (degrees) => wheel.style.setProperty("--turn", `${degrees}deg`);
const pointerAngle = (event) => {
  const box = wheel.getBoundingClientRect();
  return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
};

function openInvitation() {
  if (opened) return;
  opened = true;
  wheel.classList.remove("idle", "settle");
  wheel.classList.add("spin");
  setTurn(turned + (turned < 0 ? -300 : 300));
  wheel.disabled = true;
  document.body.classList.add("is-open", "is-ringing");
  if (song) {
    song.volume = 0.55;
    song.play().then(updateSound).catch(updateSound);
  }
  window.setTimeout(() => dropPetals(26), 900);
  window.setTimeout(() => {
    root.classList.remove("locked");
    $("#names h1").focus({ preventScroll: true });
  }, reducedMotion ? 0 : 2600);
  window.setTimeout(() => document.body.classList.remove("is-ringing"), 3500);
}

wheel.classList.add("idle");
wheel.addEventListener("pointerdown", (event) => {
  if (opened) return;
  wheel.setPointerCapture(event.pointerId);
  wheel.classList.remove("idle", "settle");
  lastAngle = pointerAngle(event);
  dragged = false;
});
wheel.addEventListener("pointermove", (event) => {
  if (lastAngle === null || opened) return;
  const angle = pointerAngle(event);
  const step = ((angle - lastAngle + 540) % 360) - 180;
  lastAngle = angle;
  turned += step;
  if (Math.abs(turned) > 5) dragged = true;
  setTurn(turned);
  if (Math.abs(turned) >= OPEN_ANGLE) openInvitation();
});
const releaseWheel = () => {
  lastAngle = null;
  if (opened) return;
  turned = 0;
  wheel.classList.add("settle");
  setTurn(0);
};
wheel.addEventListener("pointerup", releaseWheel);
wheel.addEventListener("pointercancel", releaseWheel);
// A tap or the keyboard opens it too; a half-finished drag springs back.
wheel.addEventListener("click", (event) => {
  if (dragged && event.detail !== 0) { dragged = false; return; }
  openInvitation();
});

/* ---------- Music ---------- */

const soundToggle = $("#soundToggle");
function updateSound() {
  const silent = song.paused || song.muted;
  soundToggle.setAttribute("aria-pressed", String(silent));
  soundToggle.setAttribute("aria-label", `${silent ? "Play" : "Mute"} invitation music`);
}
soundToggle.addEventListener("click", () => {
  if (song.paused) {
    song.muted = false;
    song.play().then(updateSound).catch(updateSound);
  } else {
    song.muted = !song.muted;
    updateSound();
  }
});
["play", "pause", "volumechange"].forEach((name) => song.addEventListener(name, updateSound));

/* ---------- Petals ---------- */

const petals = $("#petals");
function dropPetals(count) {
  if (reducedMotion || petals.childElementCount > 40) return;
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 98}%`;
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 160 - 80)}px`);
    petal.style.setProperty("--spin", `${Math.round(Math.random() * 900 - 450)}deg`);
    petal.style.setProperty("--scale", (0.6 + Math.random() * 0.6).toFixed(2));
    petal.style.setProperty("--fall", `${(4 + Math.random() * 3).toFixed(2)}s`);
    petal.style.setProperty("--wait", `${(Math.random() * 1.6).toFixed(2)}s`);
    petal.addEventListener("animationend", () => petal.remove(), { once: true });
    petals.append(petal);
  }
}

/* ---------- Scrolling: reveals, ships and the active link ---------- */

const reveals = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add("seen");
  reveals.unobserve(entry.target);
}), { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((element) => reveals.observe(element));

const helm = $("#helm");
const ship = $("#ship");
const sea = $(".sea");
const links = [...helm.querySelectorAll("a")];
const targets = links.map((link) => $(link.getAttribute("href")));
let lastPetalY = 0;

function onScroll() {
  const y = window.scrollY;
  const view = window.innerHeight;
  helm.style.setProperty("--progress", Math.min(1, y / Math.max(1, root.scrollHeight - view)).toFixed(4));

  const box = sea.getBoundingClientRect();
  const passage = Math.max(0, Math.min(1, (view - box.top) / (view * 0.75)));
  ship.style.setProperty("--sail", `${reducedMotion ? 0 : Math.round((passage - 1) * window.innerWidth * 0.55)}px`);

  let current = -1;
  targets.forEach((target, i) => { if (target.getBoundingClientRect().top < view * 0.5) current = i; });
  if ($("#closing").getBoundingClientRect().top < view * 0.5) current = -1;
  links.forEach((link, i) => {
    link.classList.toggle("active", i === current);
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  if (opened && Math.abs(y - lastPetalY) > view * 0.6) {
    lastPetalY = y;
    dropPetals(7);
  }
}
let queued = false;
window.addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onScroll(); });
}, { passive: true });
onScroll();

/* ---------- Countdown ---------- */

const countdown = $("#weddingCountdown");
const target = Date.parse(countdown.dataset.target);
const pad = (number) => String(number).padStart(2, "0");
function updateCountdown() {
  const left = Math.max(0, target - Date.now());
  $("#countdownDays").textContent = pad(Math.floor(left / 86_400_000));
  $("#countdownHours").textContent = pad(Math.floor((left % 86_400_000) / 3_600_000));
  $("#countdownMinutes").textContent = pad(Math.floor((left % 3_600_000) / 60_000));
  $("#countdownSeconds").textContent = pad(Math.floor((left % 60_000) / 1_000));
  if (left === 0) $("#countdownLabel").textContent = "The celebration is underway";
}
updateCountdown();
window.setInterval(updateCountdown, 1_000);
