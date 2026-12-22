const body = document.body;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Falling marigold petals ---------- */
const canvas = document.querySelector("#petals");
const context = canvas.getContext("2d");
const petalSheet = new Image();
petalSheet.src = "assets/petals.webp";
const petals = [];
let petalFrame = 0;
let petalTime = 0;

const sizeCanvas = () => {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
};

const drawPetals = (now) => {
  const step = Math.min(0.05, (now - petalTime) / 1000);
  petalTime = now;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  context.clearRect(0, 0, width, height);
  for (let index = petals.length - 1; index >= 0; index -= 1) {
    const petal = petals[index];
    petal.age += step;
    if (petal.age < 0) continue;
    petal.y += petal.fall * step;
    petal.x += Math.sin(petal.age * petal.sway + petal.phase) * 34 * step;
    if (petal.y > height + 60) { petals.splice(index, 1); continue; }
    // The sheet holds six equal cells: three blossoms, two loose petals, one jasmine.
    const cell = petalSheet.naturalWidth / 6;
    context.save();
    context.translate(petal.x, petal.y);
    context.rotate(petal.phase + petal.age * petal.spin);
    if (petal.cell > 2) context.scale(0.35 + 0.65 * Math.abs(Math.cos(petal.age * petal.sway)), 1);
    context.drawImage(petalSheet, petal.cell * cell, 0, cell, petalSheet.naturalHeight, -petal.size / 2, -petal.size / 2, petal.size, petal.size);
    context.restore();
  }
  petalFrame = petals.length ? requestAnimationFrame(drawPetals) : 0;
};

const scatter = (count, spread = 1.6) => {
  if (reducedMotion || !petalSheet.naturalWidth) return;
  for (let index = 0; index < count; index += 1) {
    const loose = Math.random() < 0.88;
    petals.push({
      cell: loose ? 3 + Math.floor(Math.random() * 2) : [0, 1, 2, 5][Math.floor(Math.random() * 4)],
      size: loose ? 26 + Math.random() * 18 : 22 + Math.random() * 12,
      x: Math.random() * canvas.clientWidth,
      y: -40,
      age: -Math.random() * spread,
      fall: 130 + Math.random() * 130,
      sway: 1.4 + Math.random() * 1.8,
      spin: Math.random() * 2.4 - 1.2,
      phase: Math.random() * 6.28,
    });
  }
  if (!petalFrame) {
    petalTime = performance.now();
    petalFrame = requestAnimationFrame(drawPetals);
  }
};
sizeCanvas();
window.addEventListener("resize", sizeCanvas);

/* ---------- Music ---------- */
const song = document.querySelector("#invitationSong");
const sound = document.querySelector("#soundToggle");
const updateSound = () => {
  const playing = !song.paused && !song.muted;
  sound.classList.toggle("is-playing", playing);
  sound.setAttribute("aria-label", playing ? "Mute invitation music" : "Play invitation music");
};
sound.addEventListener("click", () => {
  if (song.paused) {
    song.muted = false;
    song.play().catch(() => {});
  } else {
    song.muted = !song.muted;
  }
  updateSound();
});
["play", "pause", "volumechange"].forEach((name) => song.addEventListener(name, updateSound));

/* ---------- Turning the wheel ---------- */
const wheel = document.querySelector("#wheel");
const wheelImage = wheel.querySelector("img");
const dockedWheel = document.querySelector("#dockedWheel");
let turn = 0;
let opened = false;

const openInvitation = () => {
  if (opened) return;
  opened = true;
  body.classList.replace("is-closed", "is-open");
  wheel.disabled = true;
  document.querySelector("#heroReveal").removeAttribute("aria-hidden");
  song.volume = 0.55;
  const startSong = () => song.play().then(updateSound).catch(updateSound);
  startSong();
  // Phones only allow music after a finished touch, so try again when the drag is released.
  window.addEventListener("pointerup", () => { if (song.paused) startSong(); }, { once: true });

  const finish = () => {
    body.classList.add("is-docked", "is-settled");
    document.querySelector("#names").focus({ preventScroll: true });
  };
  if (reducedMotion) { finish(); return; }

  const direction = turn < 0 ? -1 : 1;
  wheelImage.animate(
    [{ transform: `rotate(${turn}deg)` }, { transform: `rotate(${turn + direction * 450}deg)` }],
    { duration: 2300, easing: "cubic-bezier(.45, .05, .2, 1)", fill: "forwards" },
  );
  // The rail slides up from below, so measure where the wheel will rest from the layout box.
  const from = wheel.getBoundingClientRect();
  const railWheel = dockedWheel.getBoundingClientRect();
  const slotTop = window.innerHeight - 60 + 2 + (58 - 78 - 30) / 2;
  const x = railWheel.left + railWheel.width / 2 - (from.left + from.width / 2);
  const y = slotTop + 39 - (from.top + from.height / 2);
  const dock = wheel.animate(
    [
      { transform: "translate(-50%, -50%)" },
      { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${78 / from.width})` },
    ],
    { duration: 1500, delay: 1500, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "forwards" },
  );
  dock.addEventListener("finish", () => body.classList.add("is-docked"));
  window.setTimeout(() => scatter(46, 3.2), 1500);
  window.setTimeout(finish, 3900);
};

let grip = null;
const angleAt = (event) => {
  const box = wheel.getBoundingClientRect();
  return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * (180 / Math.PI);
};
wheel.addEventListener("pointerdown", (event) => {
  if (opened) return;
  grip = angleAt(event);
  wheel.classList.add("is-held");
  wheel.setPointerCapture(event.pointerId);
});
wheel.addEventListener("pointermove", (event) => {
  if (grip === null || opened) return;
  const angle = angleAt(event);
  turn += ((angle - grip + 540) % 360) - 180;
  grip = angle;
  wheel.style.setProperty("--turn", `${turn}deg`);
  if (Math.abs(turn) > 110) openInvitation();
});
const release = () => { grip = null; };
wheel.addEventListener("pointerup", release);
wheel.addEventListener("pointercancel", () => { release(); wheel.classList.remove("is-held"); });
// Any tap, partial turn or key press also opens the doors.
wheel.addEventListener("click", openInvitation);

/* ---------- Scrolling ---------- */
let lastScatter = 0;
window.addEventListener("scroll", () => {
  dockedWheel.style.setProperty("--steer", `${window.scrollY * 0.22}deg`);
  if (body.classList.contains("is-settled") && Math.abs(window.scrollY - lastScatter) > 420) {
    lastScatter = window.scrollY;
    if (petals.length < 40) scatter(5, 0.8);
  }
}, { passive: true });

const links = [...document.querySelectorAll(".rail a:not(.rail-wheel)")];
const observer = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
    links.forEach((link) => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-50% 0px -50% 0px" });
document.querySelectorAll("#welcome, #invitation, #ceremony, #families, #closing").forEach((section) => observer.observe(section));

/* ---------- Countdown to the muhurtham ---------- */
const countdown = document.querySelector("#weddingCountdown");
const target = Date.parse(countdown.dataset.target);
const units = { Days: 86_400_000, Hours: 3_600_000, Minutes: 60_000, Seconds: 1_000 };
const updateCountdown = () => {
  let remaining = Math.max(0, target - Date.now());
  if (remaining === 0) document.querySelector("#countdownLabel").textContent = "The celebration is underway";
  Object.entries(units).forEach(([name, size]) => {
    document.querySelector(`#countdown${name}`).textContent = String(Math.floor(remaining / size)).padStart(2, "0");
    remaining %= size;
  });
};
updateCountdown();
window.setInterval(updateCountdown, 1_000);
