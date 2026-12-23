const root = document.documentElement;
const $ = (selector) => document.querySelector(selector);
const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Music ---------- */
const song = $("#invitationSong");
const soundToggle = $("#soundToggle");
const showSoundState = () => {
  const playing = !song.paused && !song.muted;
  soundToggle.classList.toggle("is-playing", playing);
  soundToggle.setAttribute("aria-label", playing ? "Mute invitation music" : "Play invitation music");
};
const startSong = () => {
  song.volume = 0.55;
  return song.play().then(showSoundState, showSoundState);
};
soundToggle.addEventListener("click", () => {
  if (song.paused) {
    song.muted = false;
    startSong();
  } else {
    song.muted = !song.muted;
  }
});
["play", "pause", "volumechange"].forEach((type) => song.addEventListener(type, showSoundState));

/* ---------- Petals ---------- */
const petals = $("#petals");
const scatterPetals = (count, edgesOnly = false) => {
  if (calmMotion) return;
  for (let index = 0; index < count; index += 1) {
    const petal = new Image();
    petal.src = "assets/petal.svg";
    petal.alt = "";
    const across = Math.random() * 96;
    petal.style.left = `${edgesOnly ? (across < 48 ? across / 4 : 84 + (across - 48) / 4) : across}%`; // keep text clear while reading
    petal.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * (edgesOnly ? 40 : 140))}px`);
    petal.style.setProperty("--spin", `${Math.round(Math.random() * 900 - 450)}deg`);
    petal.style.setProperty("--size", (0.6 + Math.random() * 0.7).toFixed(2));
    petal.style.setProperty("--time", `${(4 + Math.random() * 3).toFixed(2)}s`);
    petal.style.setProperty("--delay", `${(Math.random() * 1.4).toFixed(2)}s`);
    petal.addEventListener("animationend", () => petal.remove(), { once: true });
    petals.append(petal);
  }
};

/* ---------- The ship's wheel ----------
   Drag it round, or tap it. Turning it steers the two swans together. */
const wheel = $("#wheel");
const TURN_TO_OPEN = 270;
let angle = 0;
let drag = null;
let opened = false;
let steering = false;

const steer = (degrees) => {
  angle = degrees;
  root.style.setProperty("--turn", `${degrees}deg`);
  root.style.setProperty("--p", Math.min(1, Math.abs(degrees) / TURN_TO_OPEN).toFixed(4));
};

const openInvitation = () => {
  if (opened) return;
  opened = true;
  wheel.disabled = true;
  root.classList.remove("is-closed");
  root.classList.add("is-ringing");
  startSong();
  scatterPetals(22);
  $("#names h1").focus({ preventScroll: true });
  window.setTimeout(() => root.classList.remove("is-ringing"), 2900);
};

const glideTo = (target, duration, done) => {
  steering = true;
  const from = angle;
  const start = performance.now();
  const step = (now) => {
    const t = calmMotion ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
    steer(from + (target - from) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
    if (t < 1) window.requestAnimationFrame(step);
    else {
      steering = false;
      done?.();
    }
  };
  window.requestAnimationFrame(step);
};

const pointerAngle = (event) => {
  const box = wheel.getBoundingClientRect();
  return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
};

wheel.classList.add("is-idle");
wheel.addEventListener("pointerdown", (event) => {
  if (opened || steering) return;
  wheel.classList.remove("is-idle");
  wheel.setPointerCapture(event.pointerId);
  drag = { last: pointerAngle(event), travelled: 0 };
});
wheel.addEventListener("pointermove", (event) => {
  if (!drag || opened) return;
  const now = pointerAngle(event);
  const delta = ((now - drag.last + 540) % 360) - 180;
  drag.last = now;
  drag.travelled += Math.abs(delta);
  steer(angle + delta);
  if (Math.abs(angle) >= TURN_TO_OPEN) openInvitation();
});
const release = () => {
  if (!drag) return;
  const { travelled } = drag;
  drag = null;
  if (opened) {
    if (song.paused) startSong(); // some browsers only allow sound once the finger lifts
    return;
  }
  if (travelled < 8) return; // a tap: the click handler takes it from here
  if (Math.abs(angle) > 80) {
    startSong();
    glideTo(Math.sign(angle) * TURN_TO_OPEN, 1100, openInvitation);
  } else {
    glideTo(0, 600, () => wheel.classList.add("is-idle"));
    $("#wheelHint").textContent = "Keep turning, or tap the wheel";
  }
};
wheel.addEventListener("pointerup", release);
wheel.addEventListener("pointercancel", release);
wheel.addEventListener("click", () => {
  if (opened || steering) return;
  wheel.classList.remove("is-idle");
  startSong();
  glideTo(360, 2400, openInvitation);
});

/* ---------- Scroll: reveals, compass heading, the ship's passage ---------- */
const risers = document.querySelectorAll(".rise");
const seen = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
    entry.target.classList.add("is-seen");
    seen.unobserve(entry.target);
  });
}, { rootMargin: "0px 0px -12% 0px" });
risers.forEach((element) => seen.observe(element));

/* ---------- The invitation wording: a petal lands on the pond and its rings turn 0s and 1s into words ---------- */
const rippleWording = (section, copy) => {
  const LENGTH = 5.8; // seconds
  const LANDS = 1.1; // when the petal touches the water
  const TEAL = "131,240,230";
  const GOLD = "255,214,130";
  const FOAM = "240,255,250";
  const TURN = Math.PI * 2;
  const clamp = (value) => Math.max(0, Math.min(1, value));

  // The real words stay in the page for screen readers; a stand-in on top plays the animation
  const words = document.createElement("div");
  words.append(...copy.childNodes);
  const cipher = words.cloneNode(true);
  cipher.className = "cipher";
  cipher.setAttribute("aria-hidden", "true");
  cipher.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  words.style.opacity = 0;
  copy.append(words, cipher);
  const canvas = document.createElement("canvas");
  canvas.className = "ripple";
  section.append(canvas);
  const pen = canvas.getContext("2d");
  const petal = new Image();
  petal.src = "assets/petal.svg";

  const letters = [];
  const split = (node) => {
    if (node.nodeType !== Node.TEXT_NODE) return [...node.childNodes].forEach(split);
    node.replaceWith(...node.data.split(/(\s+)/).map((piece) => {
      if (!piece.trim()) return piece;
      const word = document.createElement("span"); // keeps line breaks between words only
      word.className = "cipher-word";
      for (const character of piece) {
        const element = document.createElement("span");
        element.textContent = character;
        element.style.opacity = 0;
        word.append(element);
        letters.push({ element, chance: ((letters.length * 7919) % 101) / 101 });
      }
      return word;
    }));
  };
  split(cipher);

  let width, height, centre, reach;
  const measure = () => {
    const density = Math.min(devicePixelRatio, 2);
    width = section.offsetWidth;
    height = section.offsetHeight;
    canvas.width = width * density;
    canvas.height = height * density;
    pen.setTransform(density, 0, 0, density, 0, 0);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (const letter of letters) {
      // offsets rather than on-screen boxes, so the section's slide-in does not shift them
      let x = letter.element.offsetWidth / 2;
      let y = letter.element.offsetHeight * 0.55;
      for (let parent = letter.element; parent && parent !== section; parent = parent.offsetParent) {
        x += parent.offsetLeft;
        y += parent.offsetTop;
      }
      Object.assign(letter, { x, y, font: `${parseFloat(getComputedStyle(letter.element).fontSize) * 0.72}px "Code Symbols", monospace` });
    }
    centre = { x: width / 2, y: (letters[0].y + letters.at(-1).y) / 2 };
    letters.forEach((letter) => { letter.distance = Math.hypot(letter.x - centre.x, letter.y - centre.y); });
    reach = Math.max(...letters.map((letter) => letter.distance)) + 40;
  };

  const glow = (x, y, radius, colour, strength) => {
    const light = pen.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(${colour},${strength})`);
    light.addColorStop(1, `rgba(${colour},0)`);
    pen.fillStyle = light;
    pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  const drawPetal = (fall) => {
    const y = centre.y - 330 * (1 - fall ** 1.8);
    pen.save();
    pen.globalAlpha = Math.min(1, fall * 5);
    glow(centre.x, y, 46, GOLD, 0.6);
    pen.translate(centre.x + Math.sin(fall * 6) * 16 * (1 - fall), y);
    pen.rotate(fall * 3.4);
    if (petal.complete && petal.naturalWidth) pen.drawImage(petal, -17, -17, 34, 34 * (petal.naturalHeight / petal.naturalWidth));
    pen.restore();
  };
  const drawRings = (time, radius) => {
    const strength = 1 - clamp(time - 4.4);
    glow(centre.x, centre.y, 70, GOLD, 0.6 * (1 - clamp((time - LANDS) / 0.6)));
    [[0, FOAM, 2.4, 1], [0, TEAL, 13, 0.2], [20, GOLD, 1.7, 0.8], [42, TEAL, 1.4, 0.55], [70, TEAL, 1.1, 0.3]].forEach(([behind, colour, line, opacity]) => {
      if (radius <= behind) return;
      pen.strokeStyle = `rgba(${colour},${opacity * strength})`;
      pen.lineWidth = line;
      pen.beginPath();
      for (let step = 0; step <= 90; step += 1) {
        const angle = (step / 90) * TURN;
        const wobble = radius - behind + Math.sin(angle * 9 + time * 3) * 2.4;
        pen.lineTo(centre.x + Math.cos(angle) * wobble, centre.y + Math.sin(angle) * wobble);
      }
      pen.stroke();
    });
    for (let spark = 0; spark < 22; spark += 1) {
      const angle = (spark / 22) * TURN + time * 0.3;
      glow(centre.x + Math.cos(angle) * radius, centre.y + Math.sin(angle) * radius, 12, spark % 3 ? TEAL : GOLD, 0.85 * strength);
    }
  };
  const draw = (time) => {
    pen.clearRect(0, 0, width, height);
    const landed = time >= LANDS;
    const radius = landed ? reach * clamp((time - LANDS) / 3.7) ** 0.85 : 0;
    letters.forEach(({ element, chance, x, y, distance, font }) => {
      const solved = landed ? clamp((radius - distance) / 30 + 0.3) : 0;
      element.style.opacity = solved;
      if (solved === 1) return;
      pen.font = font;
      pen.fillStyle = `rgba(${TEAL},${(1 - solved) * 0.8})`;
      pen.fillText(Math.floor(chance * 97 + time * (1.2 + chance * 2.4)) % 2 ? "1" : "0", x, y);
    });
    if (landed) drawRings(time, radius);
    else drawPetal(clamp((time - 0.15) / 0.95));
  };

  let began = 0;
  let finished = false;
  const refresh = () => {
    if (finished) return;
    measure();
    if (!began) draw(0);
  };
  const finish = () => {
    finished = true;
    cipher.remove();
    canvas.remove();
    words.style.opacity = "";
    removeEventListener("resize", refresh);
  };
  const frame = (now) => {
    if (finished) return;
    const time = Math.max(0, now - began) / 1000;
    if (time > LENGTH) return finish();
    draw(time);
    requestAnimationFrame(frame);
  };
  refresh();
  document.fonts.load('16px "Code Symbols"').then(refresh, refresh);
  document.fonts.ready.then(refresh);
  addEventListener("resize", refresh);
  copy.addEventListener("click", () => { if (began && !finished) finish(); }); // a tap skips to the words
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    measure();
    began = performance.now();
    requestAnimationFrame(frame);
  }, { threshold: 0.45 }).observe(copy);
};
if (!calmMotion) rippleWording($(".deep"), $(".deep-copy"));

const dockLinks = [...document.querySelectorAll(".dock a")];
const current = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const link = dockLinks.find((item) => item.hash === `#${entry.target.id}`);
    if (!link) return;
    if (entry.isIntersecting) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}, { rootMargin: "-50% 0px -49.9% 0px" });
document.querySelectorAll("main > section").forEach((section) => current.observe(section));

const compassRing = $("#compassRing");
const seascape = $("#seascape");
let framePending = false;
let petalMark = 0;
const passage = (element) => {
  const box = element.getBoundingClientRect();
  return Math.min(1, Math.max(0, (window.innerHeight - box.top) / (window.innerHeight + box.height)));
};
const onScroll = () => {
  framePending = false;
  if (!calmMotion) {
    compassRing.style.setProperty("--heading", `${((passage(compassRing) - 0.5) * 150).toFixed(1)}deg`);
    seascape.style.setProperty("--sail", `${(passage(seascape) * 60 - 46).toFixed(2)}vw`);
  }
  if (Math.abs(window.scrollY - petalMark) > window.innerHeight * 0.8) {
    petalMark = window.scrollY;
    if (petals.childElementCount < 8) scatterPetals(5, true);
  }
};
window.addEventListener("scroll", () => {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(onScroll);
}, { passive: true });

/* ---------- Countdown ---------- */
const targetTime = Date.parse($("#weddingCountdown").dataset.target);
const pad = (value) => String(value).padStart(2, "0");
const updateCountdown = () => {
  const remaining = Math.max(0, targetTime - Date.now());
  $("#countdownDays").textContent = pad(Math.floor(remaining / 86_400_000));
  $("#countdownHours").textContent = pad(Math.floor((remaining % 86_400_000) / 3_600_000));
  $("#countdownMinutes").textContent = pad(Math.floor((remaining % 3_600_000) / 60_000));
  $("#countdownSeconds").textContent = pad(Math.floor((remaining % 60_000) / 1_000));
  if (remaining === 0) $("#countdownLabel").textContent = "The celebration is underway";
};
updateCountdown();
window.setInterval(updateCountdown, 1_000);
