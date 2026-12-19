const scrollRegion = document.querySelector("#invitationScroll");
const sections = [...document.querySelectorAll(".scroll-region .section")];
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

const heroVideo = document.querySelector(".hero-video");
const soundToggle = document.querySelector(".sound-toggle");
soundToggle?.addEventListener("click", () => {
  if (!heroVideo) return;
  heroVideo.muted = !heroVideo.muted;
  const isMuted = heroVideo.muted;
  soundToggle.setAttribute("aria-pressed", String(!isMuted));
  soundToggle.setAttribute("aria-label", isMuted ? "Turn on video sound" : "Turn off video sound");
  soundToggle.title = isMuted ? "Sound is currently off" : "Sound is currently on";
  const label = soundToggle.querySelector(".sound-label");
  if (label) label.textContent = isMuted ? "Sound off" : "Sound on";
  if (!isMuted) heroVideo.play().catch(() => {});
});

setActiveSection("welcome");
