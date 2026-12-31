const projectList = document.querySelector("#projects");
const projectCount = document.querySelector("#work-count");
const projectFilters = [...document.querySelectorAll("[data-filter]")];
const moreButton = document.querySelector("#more-works");
const workDialog = document.querySelector("#work-dialog");
const dialogViewer = document.querySelector("#project-viewer");
const dialogTitle = document.querySelector("#project-title");
const dialogCategory = document.querySelector("#project-category");
const dialogDescription = document.querySelector("#project-description");
const dialogSource = document.querySelector("#project-source");
const dialogRole = document.querySelector("#project-role");
const previewLimit = 6;
const allowMotion = matchMedia("(prefers-reduced-motion: no-preference)");
let stopPreview = () => {};

function attachPreview(button, container, project) {
  if (!project.clip) return;
  let clip, pending;
  function stop() {
    clearTimeout(pending);
    if (!clip) return;
    clip.pause();
    clip.remove();
    clip = null;
  }
  function start() {
    if (!allowMotion.matches || document.hidden || navigator.connection?.saveData) return;
    stopPreview();
    stopPreview = stop;
    pending = setTimeout(() => {
      if (!button.isConnected || workDialog.open) return;
      const video = document.createElement("video");
      clip = video;
      video.className = "mini-preview";
      video.setAttribute("aria-hidden", "true");
      video.muted = true;
      video.playsInline = true;
      video.src = project.clip;
      video.addEventListener("playing", () => video.classList.add("ready"), {once:true});
      video.addEventListener("ended", stop, {once:true});
      container.append(video);
      video.play().catch(() => { if (clip === video) stop(); });
    }, 230);
  }
  button.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse" || e.pointerType === "pen") start();
  });
  button.addEventListener("focus", () => { if (button.matches(":focus-visible")) start(); });
  button.addEventListener("pointerleave", stop);
  button.addEventListener("blur", stop);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) stopPreview(); });
allowMotion.addEventListener("change", () => stopPreview());

let category = "all";
let showAll = false;
let revealObserver;

const soundBars = [
  9, 15, 10, 24, 30, 18, 36, 46, 30, 54, 65, 42, 71, 84, 36, 58, 46, 30, 19, 30,
  52, 69, 90, 62, 77, 68, 46, 28, 40, 61, 39, 59, 48, 34, 47, 57, 23, 32, 28, 18,
  26, 18, 13, 9,
];

function createSoundPattern() {
  const pattern = document.createElement("span");
  pattern.className = "sound-pattern";
  for (const height of soundBars) {
    const bar = document.createElement("i");
    bar.style.setProperty("--wave-height", height + "%");
    pattern.append(bar);
  }
  return pattern;
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project";
  card.dataset.reveal = "stagger";
  card.dataset.category = project.category;
  card.dataset.project = project.key;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "project-button";
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => openProject(project));

  const cover = document.createElement("span");
  cover.className = "project-media";
  cover.setAttribute("aria-hidden", "true");

  if (project.cover) {
    const image = document.createElement("img");
    image.src = project.cover;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    cover.append(image);
  } else if (project.media === "audio") {
    cover.append(createSoundPattern());
  } else {
    const fallback = document.createElement("span");
    fallback.className = "media-fallback";
    fallback.textContent = project.title;
    cover.append(fallback);
  }

  if (project.media !== "link") {
    const icon = document.createElement("span");
    icon.className = "media-icon media-icon-" + project.media;
    if (project.media === "audio") icon.textContent = "♫";
    if (project.media === "image") icon.textContent = "▧";
    cover.append(icon);
  }

  const info = document.createElement("span");
  info.className = "project-info";
  const type = document.createElement("span");
  type.className = "project-type";
  type.textContent = project.type;
  const title = document.createElement("span");
  title.className = "project-title";
  title.textContent = project.title;
  info.append(type, title);

  attachPreview(button, cover, project);
  button.append(cover, info);
  card.append(button);
  return card;
}

function renderWorks() {
  stopPreview();
  const matching = category === "all"
    ? portfolio.works
    : portfolio.works.filter(work => work.category === category);

  const displayAll = category !== "all" || showAll;
  const shown = displayAll ? matching : matching.slice(0, previewLimit);
  const cards = shown.map(createProjectCard);
  for (const card of projectList.children) revealObserver?.unobserve(card);
  projectList.replaceChildren(...cards);
  if (revealObserver) {
    for (const card of cards) {
      card.classList.add("is-awaiting-reveal");
      revealObserver.observe(card);
    }
  }

  projectCount.textContent = shown.length + (shown.length === 1 ? " project shown." : " projects shown.");

  const hasMore = category === "all" && matching.length > previewLimit;
  moreButton.hidden = !hasMore;
  moreButton.textContent = showAll ? "Back to selected work" : "View all " + matching.length + " projects";
  moreButton.setAttribute("aria-expanded", String(showAll && hasMore));
}

function openProject(project) {
  stopPreview();
  dialogRole.textContent = "My role · " + project.role;
  dialogTitle.textContent = project.title;
  dialogCategory.textContent = project.type;
  dialogDescription.textContent = project.description;
  dialogSource.href = project.source;
  dialogViewer.replaceChildren();

  if (project.media === "image") {
    const image = document.createElement("img");
    image.src = project.cover;
    image.alt = project.title;
    dialogViewer.append(image);
  } else if (project.media === "link") {
    const note = document.createElement("p");
    note.textContent = "Preview unavailable. The original Google Drive link returned a file-not-found error.";
    dialogViewer.append(note);
  } else {
    const player = document.createElement("iframe");
    player.src = "https://drive.google.com/file/d/" + project.driveId + "/preview";
    player.title = "Preview of " + project.title;
    player.allow = "fullscreen";
    if (project.media === "audio") player.className = "audio-preview";
    dialogViewer.append(player);
  }

  workDialog.showModal();
  workDialog.scrollTop = 0;
}

for (const filter of projectFilters) {
  filter.addEventListener("click", () => {
    if (category === filter.dataset.filter) return;
    category = filter.dataset.filter;
    showAll = false;
    for (const button of projectFilters) {
      button.setAttribute("aria-pressed", String(button === filter));
    }
    renderWorks();
  });
}

moreButton.addEventListener("click", () => {
  showAll = !showAll;
  renderWorks();
  if (showAll) projectList.children[previewLimit]?.querySelector("button").focus();
});

workDialog.addEventListener("close", () => dialogViewer.replaceChildren());
workDialog.addEventListener("click", event => {
  if (event.target === workDialog) workDialog.close();
});

const featured = portfolio.works.find(project => project.key === portfolio.featured);
const heroStill = document.querySelector("#hero-still");
heroStill.src = featured.cover;
heroStill.hidden = false;
const featuredButton = document.querySelector("#hero-play");
attachPreview(featuredButton, featuredButton, featured);
featuredButton.addEventListener("click", () => openProject(featured));

const certList = document.querySelector("#certificates");
const certArrow = document.querySelector("#certificate-folder .icon");
for (const certificate of portfolio.certificates) {
  const item = document.createElement("li");
  item.dataset.reveal = "stagger";
  const link = document.createElement("a");
  link.href = certificate.source;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const preview = document.createElement("span");
  preview.className = "cert-preview";
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => preview.remove());
  image.src = certificate.preview;
  preview.append(image);

  const label = document.createElement("span");
  label.className = "cert-label";
  const title = document.createElement("span");
  title.className = "cert-title";
  title.textContent = certificate.title;
  label.append(title);

  if (certificate.detail) {
    const detail = document.createElement("span");
    detail.className = "cert-detail";
    detail.textContent = certificate.detail;
    label.append(detail);
  }

  link.append(preview, label);
  if (certArrow) link.append(certArrow.cloneNode(true));
  item.append(link);
  certList.append(item);
}

renderWorks();
initializeSiteIntro();
initializeScrollReveal();
initializeShowreel();

function initializeShowreel() {
  const reel = document.querySelector("#showreel");
  if (!reel) return;
  const preview = reel.querySelector("#reel-loop");
  const motion = reel.querySelector("#reel-motion");
  const watch = reel.querySelector(".reel-watch");
  const dialog = document.querySelector("#reel-dialog");
  const player = dialog.querySelector("#reel-player");
  const error = dialog.querySelector(".reel-error");
  const autoPreview = () => allowMotion.matches && !navigator.connection?.saveData;
  let enabled = autoPreview();
  let visible = !("IntersectionObserver" in window);

  function syncPreview() {
    motion.hidden = !!preview.error;
    const label = enabled ? "Pause preview" : "Play preview";
    motion.title = label;
    motion.setAttribute("aria-label", label);
    motion.classList.toggle("paused", !enabled);
    if (!enabled || !visible || document.hidden || document.querySelector("dialog[open]")) {
      preview.pause();
      return;
    }
    if (preview.error || !preview.paused) return;
    if (!preview.hasAttribute("src")) preview.src = preview.dataset.src;
    preview.muted = true;
    preview.play().catch(e => {
      if (e.name === "AbortError") return;
      enabled = false;
      syncPreview();
    });
  }

  motion.addEventListener("click", () => {
    enabled = !enabled;
    syncPreview();
  });
  if (!visible) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .2;
      syncPreview();
    }, {threshold: .2});
    observer.observe(reel);
  }
  const dialogs = new MutationObserver(syncPreview);
  document.querySelectorAll("dialog").forEach(element => {
    dialogs.observe(element, {attributes: true, attributeFilter: ["open"]});
  });
  document.addEventListener("visibilitychange", syncPreview);
  allowMotion.addEventListener("change", () => {
    enabled = autoPreview();
    syncPreview();
  });
  syncPreview();

  // Leave the original Drive link usable without JavaScript or native MP4 support.
  if (!dialog.showModal || !player.canPlayType("video/mp4")) return;
  dialog.querySelector("#reel-original").href = watch.href;
  watch.setAttribute("aria-haspopup", "dialog");
  watch.setAttribute("aria-controls", dialog.id);
  watch.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    stopPreview();
    preview.pause();
    error.hidden = true;
    dialog.showModal();
    player.src = player.dataset.src;
    player.muted = false;
    player.play().catch(e => {
      if (e.name === "NotSupportedError" && dialog.open) error.hidden = false;
    });
  });
  player.addEventListener("error", () => {
    if (dialog.open) error.hidden = false;
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  });
}

function initializeScrollReveal() {
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function reveal(element) {
    element.classList.remove("is-awaiting-reveal");
    revealObserver.unobserve(element);
  }

  revealObserver = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) reveal(target);
    }
  }, { threshold: .15 });

  const pending = "[data-reveal].is-awaiting-reveal";
  for (const element of document.querySelectorAll("[data-reveal]")) {
    element.classList.add("is-awaiting-reveal");
  }

  document.addEventListener("focusin", event => {
    if (!event.target.matches(":focus-visible")) return;
    const element = event.target.closest(pending);
    if (element) reveal(element);
  });

  function observePendingElements() {
    document.querySelectorAll(pending).forEach(element => revealObserver.observe(element));
  }

  const intro = document.querySelector("#site-intro");
  if (intro?.open) {
    // Begin the existing slide-ins as the dark backdrop clears. Skip and
    // playback failures still reveal the page through the close event.
    function onUnveil(event) {
      if (event.type !== "close" && (event.target !== intro || event.animationName !== "intro-unveil")) return;
      intro.removeEventListener("animationstart", onUnveil);
      intro.removeEventListener("close", onUnveil);
      observePendingElements();
    }
    intro.addEventListener("animationstart", onUnveil);
    intro.addEventListener("close", onUnveil);
  } else {
    observePendingElements();
  }
}

function initializeSiteIntro() {
  const intro = document.querySelector("#site-intro");
  if (!intro?.showModal) return;

  const video = intro.querySelector("video");
  const videoSource = video?.dataset.src;
  if (!videoSource) return;

  const replay = document.querySelector("#intro-replay");
  const sound = intro.querySelector("#intro-sound");
  const mark = intro.querySelector(".intro-mark");
  const brand = document.querySelector("#brand-logo");
  const viewedKey = "ijat-intro-viewed:" + videoSource;
  let playbackTimeout;
  let focusAfterClose;
  let flightFrame;

  function alignLogo() {
    const stage = intro.getBoundingClientRect();
    const target = brand.getBoundingClientRect();
    // The original 1920 x 1080 composition centers an 860px square PNG.
    // Match object-fit: contain, including the letterboxing on phones.
    const size = 860 * Math.min(stage.width / 1920, stage.height / 1080);
    if (!size || !target.width) return false;
    mark.style.setProperty("--mark-size", size + "px");
    mark.style.setProperty("--mark-x", target.left + target.width / 2 - stage.left - stage.width / 2 + "px");
    mark.style.setProperty("--mark-y", target.top + target.height / 2 - stage.top - stage.height / 2 + "px");
    mark.style.setProperty("--mark-scale", target.width / size);
    return true;
  }

  // Use the final hold in the original clip, leaving its length and audio intact.
  function followIntro() {
    if (!intro.open || video.paused || !allowMotion.matches || !mark || !brand ||
        intro.classList.contains("is-landing")) return;
    const remaining = video.duration - video.currentTime;
    if (!Number.isFinite(remaining) || remaining > 1.28) {
      flightFrame = requestAnimationFrame(followIntro);
      return;
    }
    if (remaining < .55 || !mark.naturalWidth || !alignLogo()) return;
    intro.style.setProperty("--flight", remaining + "s");
    intro.classList.add("is-landing");
    // Muted autoplay can pause once the wipe fully clips the video, so the
    // motion owns the exit. Keep a deadline even if animations are suppressed.
    window.clearTimeout(playbackTimeout);
    playbackTimeout = window.setTimeout(dismiss, remaining * 1000 + 150);
  }

  mark?.addEventListener("animationend", event => {
    if (event.animationName === "intro-land") dismiss();
  });

  window.addEventListener("resize", () => {
    if (intro.open && intro.classList.contains("is-landing")) alignLogo();
  });

  function dismiss() {
    if (intro.open) intro.close();
  }

  function waitForPlayback() {
    if (!intro.open || intro.classList.contains("is-landing")) return;
    window.clearTimeout(playbackTimeout);
    playbackTimeout = window.setTimeout(dismiss, 7000);
  }

  function openIntro(focusTarget, start = 0) {
    stopPreview();
    if (intro.open) return;
    focusAfterClose = focusTarget;
    video.muted = true;
    sound.textContent = "Play with sound";
    intro.showModal();
    waitForPlayback();
    video.src = videoSource;
    if (start > 0) video.currentTime = start;
  }

  intro.querySelector("#intro-skip").addEventListener("click", dismiss);
  video.addEventListener("ended", dismiss);
  video.addEventListener("error", dismiss);
  video.addEventListener("waiting", waitForPlayback);
  video.addEventListener("playing", () => {
    if (!intro.open || intro.classList.contains("is-landing")) return;
    window.clearTimeout(playbackTimeout);
    intro.classList.add("has-video");
    cancelAnimationFrame(flightFrame);
    followIntro();
  });
  video.addEventListener("volumechange", () => {
    sound.textContent = video.muted ? "Play with sound" : "Mute";
  });

  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) {
      intro.classList.remove("is-landing");
      if (focusAfterClose !== scrub) video.currentTime = 0;
      waitForPlayback();
      video.play().catch(() => { video.muted = true; });
    }
  });

  intro.addEventListener("close", () => {
    window.clearTimeout(playbackTimeout);
    cancelAnimationFrame(flightFrame);
    video.pause();
    video.removeAttribute("src");
    video.load();
    intro.classList.remove("has-video", "is-landing");
    try {
      sessionStorage.setItem(viewedKey, "1");
    } catch {
      // Closing the intro does not depend on storage.
    }
    focusAfterClose?.focus({ preventScroll: true });
  });

  if (replay) {
    replay.addEventListener("click", () => openIntro(replay));
    replay.hidden = false;
  }

  const scrub = document.querySelector("#scrub");
  const tc = document.querySelector("#tc");
  const timeline = scrub.parentElement;
  const position = (event) => {
    const rect = scrub.getBoundingClientRect();
    return Math.max(0, Math.min(.96, (event.clientX - rect.left) / rect.width));
  };
  const setHead = fraction => {
    timeline.style.setProperty("--pos", (fraction * 100) + "%");
    tc.textContent = "00:0" + Math.floor(fraction * 4);
  };
  scrub.hidden = false;
  scrub.addEventListener("pointermove", e => setHead(position(e)));
  scrub.addEventListener("pointerleave", () => setHead(0));
  scrub.addEventListener("click", e => openIntro(scrub, e.detail ? position(e) * 4 : 0));
  intro.addEventListener("close", () => setHead(0));

  if ((location.hash && location.hash !== "#mula") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (sessionStorage.getItem(viewedKey)) return;
  } catch {
    // Embedded browsers can disable session storage.
  }
  openIntro(document.querySelector("#kandungan"));
}

const nav = document.querySelector("#nav");
const menu = document.querySelector(".menu");
function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  showMenu(open);
  if (open) nav.querySelector("a").focus({preventScroll:true});
});
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", e => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) showMenu(false);
});
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
function markActive() {
  const atEnd = Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
  let active = 0;
  sections.forEach((section,i) => {
    if (section.getBoundingClientRect().top <= 120 || atEnd) active = i;
  });
  if (!links[active].hasAttribute("aria-current")) {
    nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
    links[active].setAttribute("aria-current", "location");
  }
}
markActive();
window.addEventListener("scroll",markActive,{passive:true});
window.addEventListener("resize",markActive);

function initializeToolMotion() {
  const section = document.querySelector("#tools");
  const toggle = document.querySelector("#tools-motion");
  if (!section || !toggle) return;

  section.querySelectorAll(".tools-list").forEach((list, row) => {
    const faces = list.querySelectorAll("li > span");
    list.style.setProperty("--cycle", faces.length * 1.25 + "s");
    faces.forEach((face, index) => {
      // Two outward-facing sides keep the wordmarks legible through each turn.
      const rotor = document.createElement("div");
      rotor.className = "tool-rotor";
      rotor.setAttribute("aria-hidden", "true");
      rotor.style.setProperty("--delay", (.35 + index * 1.25 + row * .55) + "s");
      face.replaceWith(rotor);
      rotor.append(face, face.cloneNode(true));
    });
  });

  function setMotion(enabled) {
    section.classList.toggle("motion-on", enabled);
    toggle.querySelector("span").textContent = enabled ? "Pause animation" : "Play animation";
  }
  toggle.addEventListener("click", () => setMotion(!section.classList.contains("motion-on")));
  allowMotion.addEventListener("change", () => setMotion(allowMotion.matches));
  setMotion(allowMotion.matches);
  toggle.hidden = false;
}

initializeToolMotion();
