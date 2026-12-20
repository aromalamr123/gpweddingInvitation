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
openInvitationButton?.addEventListener("click", () => {
  if (!heroMedia || !openingCover) return;
  heroMedia.classList.add("is-open");
  openingCover.setAttribute("aria-hidden", "true");
  document.querySelector("#heroReveal")?.setAttribute("aria-hidden", "false");
  openInvitationButton.disabled = true;
  window.setTimeout(() => {
    openingCover.remove();
    experience?.classList.add("is-open");
    invitationShell?.classList.add("is-open");
    document.querySelector(".hero-copy h1")?.focus({ preventScroll: true });
  }, 850);
});

setActiveSection("welcome");
