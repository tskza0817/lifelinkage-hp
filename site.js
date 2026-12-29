const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

if (menuButton && siteNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "メニューを開く" : "メニューを閉じる");
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "メニューを開く");
      siteNav.classList.remove("is-open");
    }
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const slides = [...carousel.querySelectorAll(".hero-slide")];
  const dots = [...carousel.querySelectorAll("[data-slide-to]")];
  const previous = carousel.querySelector("[data-slide-previous]");
  const next = carousel.querySelector("[data-slide-next]");
  const pause = carousel.querySelector("[data-slide-pause]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let isPaused = reducedMotion;
  let isHovered = false;
  let hasFocus = false;
  let timer;

  if (reducedMotion && pause) {
    pause.setAttribute("aria-label", "スライドを再生");
    pause.textContent = "▶";
  }

  function startTimer() {
    window.clearInterval(timer);
    if (isPaused || isHovered || hasFocus || document.hidden) return;
    timer = window.setInterval(() => showSlide(activeIndex + 1), 6000);
  }

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      dots[slideIndex]?.setAttribute("aria-current", String(isActive));
    });
    startTimer();
  }

  previous?.addEventListener("click", () => showSlide(activeIndex - 1));
  next?.addEventListener("click", () => showSlide(activeIndex + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index)));
  pause?.addEventListener("click", () => {
    isPaused = !isPaused;
    pause.setAttribute("aria-label", isPaused ? "スライドを再生" : "スライドを一時停止");
    pause.textContent = isPaused ? "▶" : "Ⅱ";
    startTimer();
  });
  carousel.addEventListener("mouseenter", () => {
    isHovered = true;
    startTimer();
  });
  carousel.addEventListener("mouseleave", () => {
    isHovered = false;
    startTimer();
  });
  carousel.addEventListener("focusin", () => {
    hasFocus = true;
    startTimer();
  });
  carousel.addEventListener("focusout", (event) => {
    hasFocus = carousel.contains(event.relatedTarget);
    startTimer();
  });
  document.addEventListener("visibilitychange", startTimer);
  startTimer();
}

const categoryFilter = document.querySelector("#property-category");
const areaFilter = document.querySelector("#property-area");
const propertyCards = [...document.querySelectorAll(".property-card")];
const listingCount = document.querySelector("#listing-count");
const noResults = document.querySelector("#no-results");

function filterProperties() {
  if (!categoryFilter || !areaFilter) return;
  let visibleCount = 0;
  propertyCards.forEach((card) => {
    const categoryMatches = categoryFilter.value === "all" || card.dataset.category === categoryFilter.value;
    const areaMatches = areaFilter.value === "all" || card.dataset.area === areaFilter.value;
    const visible = categoryMatches && areaMatches;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  if (listingCount) listingCount.textContent = `${visibleCount}件`;
  if (noResults) noResults.hidden = visibleCount > 0;
}

categoryFilter?.addEventListener("change", filterProperties);
areaFilter?.addEventListener("change", filterProperties);
filterProperties();
