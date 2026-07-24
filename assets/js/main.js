document.documentElement.classList.add("js");

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const dropdownButtons = [...document.querySelectorAll(".nav-label button")];
const mobileQuery = window.matchMedia("(max-width: 53.99rem)");

const closeDropdowns = (exceptButton) => {
  dropdownButtons.forEach((button) => {
    if (button === exceptButton) return;
    button.setAttribute("aria-expanded", "false");
    button.closest(".nav-item").querySelector(".submenu")?.classList.remove("is-open");
  });
};

const closeMenu = () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  navigation?.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  closeDropdowns();
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navigation?.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

dropdownButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    closeDropdowns(button);
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.closest(".nav-item").querySelector(".submenu")?.classList.toggle("is-open", !isExpanded);
  });
});

navigation?.addEventListener("click", (event) => {
  if (mobileQuery.matches && event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const wasOpen = menuToggle?.getAttribute("aria-expanded") === "true";
    closeMenu();
    if (wasOpen) menuToggle?.focus();
  }
});

mobileQuery.addEventListener("change", closeMenu);

const updateHeader = () => {
  header?.classList.toggle("is-sticky", window.scrollY > 90);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const heroVideo = document.querySelector("[data-hero-video]");

const initializeHeroVideo = () => {
  if (!heroVideo || reducedMotion.matches || navigator.connection?.saveData) return;

  const sourceUrl = heroVideo.dataset.src;
  if (!sourceUrl) return;

  const source = document.createElement("source");
  source.src = sourceUrl;
  source.type = "video/mp4";
  heroVideo.append(source);
  heroVideo.removeAttribute("data-src");
  heroVideo.load();

  const revealVideo = async () => {
    heroVideo.classList.add("is-ready");
    try {
      await heroVideo.play();
    } catch {}
  };

  if (heroVideo.readyState >= 3) {
    revealVideo();
  } else {
    heroVideo.addEventListener("canplay", revealVideo, { once: true });
  }
};

if (document.readyState === "complete") {
  window.setTimeout(initializeHeroVideo, 250);
} else {
  window.addEventListener("load", () => window.setTimeout(initializeHeroVideo, 250), { once: true });
}

const revealItems = [...document.querySelectorAll(".reveal")];

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const featureScrollSection = document.querySelector("[data-feature-scroll]");
const featureTrack = featureScrollSection?.querySelector("[data-feature-track]");
const featureCards = [...(featureTrack?.querySelectorAll(".feature-card") ?? [])];
const featureScrollQuery = window.matchMedia("(min-width: 64rem)");
let featureScrollFrame = 0;

const updateFeatureScroll = () => {
  featureScrollFrame = 0;
  if (!featureScrollSection?.classList.contains("features-scroll--active") || !featureTrack) return;

  const sectionRect = featureScrollSection.getBoundingClientRect();
  const scrollDistance = featureScrollSection.offsetHeight - window.innerHeight;
  const progress = Math.min(1, Math.max(0, -sectionRect.top / scrollDistance));
  const cardProgress = progress * (featureCards.length - 1);
  const cardStep = featureTrack.clientHeight + 24;

  featureCards.forEach((card, index) => {
    const distance = index - cardProgress;
    const visibleDistance = Math.abs(distance);
    card.style.transform = `translate3d(0, ${distance * cardStep}px, 0)`;
    card.style.opacity = String(Math.max(0.12, 1 - visibleDistance * 0.72));
    card.style.pointerEvents = visibleDistance < 0.5 ? "auto" : "none";
    card.classList.toggle("is-current", Math.round(cardProgress) === index);
  });
};

const requestFeatureScrollUpdate = () => {
  if (featureScrollFrame) return;
  featureScrollFrame = window.requestAnimationFrame(updateFeatureScroll);
};

const configureFeatureScroll = () => {
  const shouldActivate = featureScrollQuery.matches && !reducedMotion.matches && featureCards.length > 1;
  featureScrollSection?.classList.toggle("features-scroll--active", shouldActivate);

  if (!shouldActivate) {
    featureCards.forEach((card) => {
      card.style.removeProperty("transform");
      card.style.removeProperty("opacity");
      card.style.removeProperty("pointer-events");
      card.classList.remove("is-current");
    });
  }

  requestFeatureScrollUpdate();
};

configureFeatureScroll();
window.addEventListener("scroll", requestFeatureScrollUpdate, { passive: true });
window.addEventListener("resize", requestFeatureScrollUpdate, { passive: true });
featureScrollQuery.addEventListener("change", configureFeatureScroll);
reducedMotion.addEventListener("change", configureFeatureScroll);
