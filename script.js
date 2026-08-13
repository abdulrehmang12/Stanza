document.documentElement.classList.add("js");

const preloader = document.querySelector("[data-preloader]");
const header = document.querySelector("[data-header]");
const menuButton = document.querySelector(".menu-button");
const mobileMenu = document.querySelector(".mobile-menu");
const dropdown = document.querySelector(".dropdown");
const dropdownToggle = document.querySelector(".dropdown-toggle");
const featuredSection = document.querySelector("[data-featured-scroll]");
const featuredCards = [...document.querySelectorAll("[data-card]")];
const featuredTitle = document.querySelector("[data-featured-title]");
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const latestFilters = [...document.querySelectorAll("[data-latest-filter]")];
const latestCards = [...document.querySelectorAll("[data-latest-card]")];
const faqItems = [...document.querySelectorAll(".faq-item")];
const instagramTiles = [...document.querySelectorAll(".instagram-tile")];
const preloaderStarted = performance.now();

if (preloader) {
  document.body.classList.add("is-preloading");
}

function finishPreloader() {
  if (!preloader) {
    return;
  }

  const elapsed = performance.now() - preloaderStarted;
  const delay = Math.max(0, 650 - elapsed);

  window.setTimeout(() => {
    preloader.classList.add("is-loaded");
    document.body.classList.remove("is-preloading");
    window.setTimeout(() => preloader.remove(), 560);
  }, delay);
}

if (document.readyState === "complete") {
  finishPreloader();
} else {
  window.addEventListener("load", finishPreloader, { once: true });
}

menuButton.addEventListener("click", () => {
  const isOpen = header.classList.toggle("is-menu-open");

  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

mobileMenu.addEventListener("click", (event) => {
  if (!event.target.matches("a")) {
    return;
  }

  header.classList.remove("is-menu-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
});

dropdownToggle.addEventListener("click", () => {
  const isOpen = dropdown.classList.toggle("is-open");
  dropdownToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("click", (event) => {
  if (dropdown.contains(event.target)) {
    return;
  }

  dropdown.classList.remove("is-open");
  dropdownToggle.setAttribute("aria-expanded", "false");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  header.classList.remove("is-menu-open");
  dropdown.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  dropdownToggle.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
});

latestFilters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const activeFilter = filterButton.dataset.latestFilter || "all";

    latestFilters.forEach((button) => {
      button.classList.toggle("is-active", button === filterButton);
    });

    latestCards.forEach((card) => {
      const category = card.dataset.latestCategory || "";
      card.classList.toggle(
        "is-hidden",
        activeFilter !== "all" && category !== activeFilter
      );
    });
  });
});

faqItems.forEach((item) => {
  const question = item.querySelector(".faq-question");

  question.addEventListener("click", () => {
    const shouldOpen = !item.classList.contains("is-open");

    faqItems.forEach((faqItem) => {
      faqItem.classList.remove("is-open");
      faqItem
        .querySelector(".faq-question")
        .setAttribute("aria-expanded", "false");
    });

    if (shouldOpen) {
      item.classList.add("is-open");
      question.setAttribute("aria-expanded", "true");
    }
  });
});

let ticking = false;
let instagramTicking = false;

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function smoothstep(edge0, edge1, value) {
  const x = clamp((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
}

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

function updateFeaturedScroll() {
  ticking = false;

  if (!featuredSection || window.innerWidth <= 740) {
    featuredCards.forEach((card) => {
      card.style.transform = "";
      card.style.setProperty("--info-opacity", "1");
    });
    if (featuredTitle) {
      featuredTitle.style.opacity = "";
      featuredTitle.style.transform = "";
    }
    return;
  }

  const featuredTop = featuredSection.offsetTop;
  const animationStart = Math.max(0, featuredTop - window.innerHeight * 0.7);
  const animationEnd =
    featuredTop + featuredSection.offsetHeight - window.innerHeight * 0.9;
  const progress = clamp(
    (window.scrollY - animationStart) / Math.max(1, animationEnd - animationStart)
  );

  featuredCards.forEach((card, index) => {
    const startX = Number(card.dataset.startX || 0);
    const startY = Number(card.dataset.startY || 0);
    const delay = index < 2 ? 0 : 0.08;
    const localProgress = clamp((progress - delay) / 0.72);
    const eased = easeOutCubic(localProgress);
    const x = startX * (1 - eased);
    const y = startY * (1 - eased);
    const infoOpacity = smoothstep(0.82, 1, localProgress);

    card.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    card.style.setProperty("--info-opacity", infoOpacity.toFixed(3));
  });

  if (featuredTitle) {
    const titleIn = smoothstep(0.42, 0.56, progress);
    featuredTitle.style.opacity = titleIn.toFixed(3);
    featuredTitle.style.transform = `translateY(${(1 - titleIn) * 18}px)`;
  }
}

function requestFeaturedUpdate() {
  if (ticking) {
    return;
  }

  ticking = true;
  requestAnimationFrame(updateFeaturedScroll);
}

function updateInstagramDrift() {
  instagramTicking = false;

  if (window.innerWidth <= 980 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    instagramTiles.forEach((tile) => {
      tile.style.transform = "";
    });
    return;
  }

  instagramTiles.forEach((tile, index) => {
    const rect = tile.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const distance = (center - window.innerHeight / 2) / window.innerHeight;
    const direction = tile.classList.contains("drift-down") ? 1 : -1;
    const strength = tile.classList.contains("drift-up") || tile.classList.contains("drift-down") ? 34 : 14;
    const y = Math.max(-34, Math.min(34, distance * strength * direction + (index % 2 ? 4 : -4)));

    tile.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
  });
}

function requestInstagramUpdate() {
  if (instagramTicking) {
    return;
  }

  instagramTicking = true;
  requestAnimationFrame(updateInstagramDrift);
}

window.addEventListener("scroll", requestFeaturedUpdate, { passive: true });
window.addEventListener("scroll", requestInstagramUpdate, { passive: true });
window.addEventListener("resize", requestFeaturedUpdate);
window.addEventListener("resize", requestInstagramUpdate);
window.addEventListener("load", updateFeaturedScroll);
window.addEventListener("load", updateInstagramDrift);
updateFeaturedScroll();
updateInstagramDrift();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
