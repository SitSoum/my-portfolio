// =========================
// Motion
// =========================
// Sections start hidden only when this class is set, so without JavaScript, or with reduced motion,
// everything is simply visible.

const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

if (motionOK && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion");
  const reveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        reveal.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
}

// =========================
// Mobile navigation
// =========================

const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-links a");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

// Close the menu after a link is chosen, and on Escape (returning focus to the button).
navItems.forEach((link) => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

// =========================
// Active section on scroll
// =========================

const sections = document.querySelectorAll("main section[id]");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navItems.forEach((link) => {
        const current = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("active", current);
        if (current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

sections.forEach((section) => observer.observe(section));

// =========================
// Project viewer
// =========================
// A project with a data-video path gets a Play demo button and chapter buttons.
// The video element is created only when the visitor asks for it.

const players = [];

document.querySelectorAll(".project").forEach((project) => {
  const source = project.dataset.video;
  if (!source) return;

  const media = project.querySelector(".project-media");
  const poster = project.querySelector(".project-poster");
  const playButton = project.querySelector(".play-demo");
  const chapterList = project.querySelector(".chapters");
  const chapters = [...project.querySelectorAll(".chapter")];
  const title = project.querySelector("h3")?.textContent.trim() || "Project";
  let video = null;

  project.classList.add("has-video");
  playButton.hidden = false;
  if (chapterList) chapterList.hidden = false;

  // Create the inline player in the same frame as the poster.
  function load() {
    if (video) return video;
    video = document.createElement("video");
    video.src = source;
    video.poster = poster.currentSrc || poster.src;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-label", title + " demo");
    if (project.dataset.captions) {
      const track = document.createElement("track");
      Object.assign(track, { kind: "captions", src: project.dataset.captions, srclang: "en", label: "English", default: true });
      video.append(track);
    }
    video.addEventListener("play", () => {
      players.forEach((other) => { if (other !== video) other.pause(); });
    });
    video.addEventListener("timeupdate", markChapter);
    media.append(video);
    media.classList.add("playing");
    players.push(video);
    return video;
  }

  // Seek once the duration is known; before that, setting currentTime may be ignored.
  function playFrom(seconds) {
    const player = load();
    const start = () => {
      if (seconds !== null) player.currentTime = Math.min(seconds, player.duration || seconds);
      player.play().catch(() => {});
    };
    if (player.readyState >= 1) start();
    else player.addEventListener("loadedmetadata", start, { once: true });
    player.focus({ preventScroll: true });
  }

  // Highlight the chapter that contains the current playback time.
  function markChapter() {
    let active = null;
    chapters.forEach((chapter) => {
      if (video.currentTime >= Number(chapter.dataset.time) - 0.25) active = chapter;
    });
    chapters.forEach((chapter) => chapter.setAttribute("aria-current", String(chapter === active)));
  }

  playButton.addEventListener("click", () => playFrom(null));
  chapters.forEach((chapter) => {
    chapter.addEventListener("click", () => playFrom(Number(chapter.dataset.time)));
  });
});
