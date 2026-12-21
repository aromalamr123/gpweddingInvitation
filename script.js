const scrollRegion = document.querySelector("#invitationScroll");
const sections = [...document.querySelectorAll(".scroll-region .section:not(#welcome)")];
const navLinks = [...document.querySelectorAll(".bottom-nav a")];
const railDots = [...document.querySelectorAll(".rail-dots i")];

const setActiveSection = (activeId) => {
  const activeIndex = sections.findIndex((section) => section.id === activeId);
  navLinks.forEach((link) => {
    const active = link.getAttribute("href") === `#${activeId}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  railDots.forEach((dot, index) => dot.classList.toggle("active", index === activeIndex));
  const railNumber = document.querySelector(".rail-number");
  if (railNumber && activeIndex >= 0) railNumber.textContent = `${String(activeIndex + 1).padStart(2, "0")} — 04`;
};

const sectionObserver = new IntersectionObserver((entries) => {
  const visibleSections = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
  if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
}, { root: scrollRegion, threshold: [0.2, 0.45, 0.7] });

sections.forEach((section) => sectionObserver.observe(section));

const heroMedia = document.querySelector("#heroMedia");
const openingCover = document.querySelector("#openingCover");
const experience = document.querySelector(".experience");
const invitationShell = document.querySelector(".invitation-shell");
const openInvitationButton = document.querySelector(".opening-compass");
const invitationSong = document.querySelector("#invitationSong");
const soundToggle = document.querySelector("#soundToggle");

const updateSoundToggle = () => {
  if (!invitationSong || !soundToggle) return;
  const isPlaying = !invitationSong.paused;
  const label = soundToggle.querySelector(".sound-label");
  const action = !isPlaying ? "Play" : invitationSong.muted ? "Unmute" : "Mute";
  if (label) label.textContent = action.toUpperCase();
  soundToggle.setAttribute("aria-label", `${action} invitation music`);
  soundToggle.title = `${action} invitation music`;
  soundToggle.setAttribute("aria-pressed", String(invitationSong.muted));
};

openInvitationButton?.addEventListener("click", () => {
  if (!heroMedia || !openingCover) return;
  heroMedia.classList.add("is-open");
  openingCover.setAttribute("aria-hidden", "true");
  document.querySelector("#heroReveal")?.setAttribute("aria-hidden", "false");
  openInvitationButton.disabled = true;
  if (invitationSong) {
    invitationSong.volume = 0.55;
    invitationSong.play().then(updateSoundToggle).catch(updateSoundToggle);
  }
  window.setTimeout(() => {
    openingCover.remove();
    experience?.classList.add("is-open");
    invitationShell?.classList.add("is-open");
    document.querySelector(".hero-copy h1")?.focus({ preventScroll: true });
  }, 850);
});

soundToggle?.addEventListener("click", () => {
  if (!invitationSong) return;
  if (invitationSong.paused) {
    invitationSong.muted = false;
    invitationSong.play().then(updateSoundToggle).catch(updateSoundToggle);
    return;
  }
  invitationSong.muted = !invitationSong.muted;
  updateSoundToggle();
});

invitationSong?.addEventListener("play", updateSoundToggle);
invitationSong?.addEventListener("pause", updateSoundToggle);
invitationSong?.addEventListener("volumechange", updateSoundToggle);

setActiveSection("welcome");

const weddingCountdown = document.querySelector("#weddingCountdown");
if (weddingCountdown) {
  const targetTime = Date.parse(weddingCountdown.dataset.target);
  const countdownFields = {
    days: document.querySelector("#countdownDays"),
    hours: document.querySelector("#countdownHours"),
    minutes: document.querySelector("#countdownMinutes"),
    seconds: document.querySelector("#countdownSeconds"),
  };
  const updateCountdown = () => {
    const remaining = Math.max(0, targetTime - Date.now());
    const days = Math.floor(remaining / 86_400_000);
    const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
    const minutes = Math.floor((remaining % 3_600_000) / 60_000);
    const seconds = Math.floor((remaining % 60_000) / 1_000);
    countdownFields.days.textContent = String(days).padStart(2, "0");
    countdownFields.hours.textContent = String(hours).padStart(2, "0");
    countdownFields.minutes.textContent = String(minutes).padStart(2, "0");
    countdownFields.seconds.textContent = String(seconds).padStart(2, "0");
    if (remaining === 0) {
      document.querySelector(".countdown-panel .eyebrow").textContent = "The celebration is underway";
    }
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1_000);
}

const petalLayer = document.querySelector("#petalLayer");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastPetalBurst = 0;
let lastPetalScrollTop = 0;

scrollRegion.addEventListener("scroll", () => {
  if (!petalLayer || !invitationShell.classList.contains("is-open") || prefersReducedMotion) return;
  const currentScrollTop = scrollRegion.scrollTop;
  if (Math.abs(currentScrollTop - lastPetalScrollTop) < 72) return;

  const now = performance.now();
  if (now - lastPetalBurst < 460) return;
  lastPetalBurst = now;
  lastPetalScrollTop = currentScrollTop;

  const dropDistance = petalLayer.clientHeight + 48;
  for (let index = 0; index < 8; index += 1) {
    const petal = document.createElement("span");
    petal.className = "gold-petal";
    petal.style.left = `${4 + Math.random() * 92}%`;
    petal.style.setProperty("--petal-drop", `${dropDistance}px`);
    petal.style.setProperty("--petal-drift", `${Math.round(Math.random() * 180 - 90)}px`);
    petal.style.setProperty("--petal-spin", `${Math.round(Math.random() * 720 - 360)}deg`);
    petal.style.setProperty("--petal-scale", (0.7 + Math.random() * 0.7).toFixed(2));
    petal.style.setProperty("--fall-time", `${(1.8 + Math.random() * 0.9).toFixed(2)}s`);
    petal.style.setProperty("--fall-delay", `${Math.round(Math.random() * 220)}ms`);
    petal.addEventListener("animationend", () => petal.remove(), { once: true });
    petalLayer.append(petal);
  }
});
