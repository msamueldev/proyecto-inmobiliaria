/* ============================================================
   LUXEHOME - INMOBILIARIA DE LUJO
   JavaScript principal
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initMobileMenu();
  initRevealAnimations();
  initCounters();
  initCarousel();
  initPropertyFilters();
  initGallery();
  initAdvancedSearch();
  initSmoothScroll();
  initFormValidation();
  detectCurrentPage();
});

/* --- Header: cambio de fondo al hacer scroll --- */
function initHeaderScroll() {
  const header = document.querySelector(".main-header");
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 80) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll(); // Estado inicial
}

/* --- Menú móvil / hamburguesa --- */
function initMobileMenu() {
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.querySelector(".mobile-menu");
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener("click", () => {
    const isActive = hamburger.classList.contains("active");
    hamburger.classList.toggle("active");
    mobileMenu.classList.toggle("active");
    hamburger.setAttribute("aria-expanded", !isActive);
    document.body.style.overflow = isActive ? "" : "hidden";
  });

  // Cerrar menú al hacer clic en un enlace
  const mobileLinks = mobileMenu.querySelectorAll("a");
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      mobileMenu.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  // Cerrar al hacer clic fuera
  document.addEventListener("click", (e) => {
    if (
      mobileMenu.classList.contains("active") &&
      !mobileMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      hamburger.classList.remove("active");
      mobileMenu.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
  });
}

/* --- Intersection Observer: animaciones reveal --- */
function initRevealAnimations() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          // Stagger delay para why-us items
          const staggerGroup = entry.target.closest("[data-stagger]");
          if (staggerGroup) {
            const items = staggerGroup.querySelectorAll(".reveal");
            items.forEach((item, index) => {
              item.style.transitionDelay = `${index * 150}ms`;
            });
          }

          // Activar animación de iconos en value cards
          if (entry.target.classList.contains("value-card")) {
            entry.target.classList.add("visible");
          }

          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -30px 0px" },
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* --- Contadores animados --- */
function initCounters() {
  const counterItems = document.querySelectorAll(
    ".counter-number[data-target]",
  );
  if (!counterItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-target"), 10);
          const suffix = el.getAttribute("data-suffix") || "";
          animateCounter(el, target, suffix);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 },
  );

  counterItems.forEach((el) => observer.observe(el));
}

function animateCounter(element, target, suffix) {
  const duration = 2000;
  const startTime = performance.now();
  const startValue = 0;

  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const update = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutExpo(progress);
    const currentValue = Math.floor(
      startValue + (target - startValue) * easedProgress,
    );

    element.textContent = currentValue + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target + suffix;
    }
  };

  requestAnimationFrame(update);
}

/* --- Carrusel de propiedades destacadas --- */
function initCarousel() {
  const track = document.querySelector(".carousel-track");
  const slides = document.querySelectorAll(".carousel-slide");
  const dotsContainer = document.querySelector(".carousel-dots");
  if (!track || !slides.length) return;

  let currentSlide = 0;
  let autoplayInterval;
  let startX = 0;
  let endX = 0;
  const totalSlides = slides.length;

  // Crear dots
  if (dotsContainer) {
    dotsContainer.innerHTML = "";
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("button");
      dot.classList.add("carousel-dot");
      dot.setAttribute("aria-label", `Ir a propiedad ${i + 1}`);
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  const dots = document.querySelectorAll(".carousel-dot");

  function getSlidesPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function updateCarousel() {
    const slidesPerView = getSlidesPerView();
    const slideWidth = track.clientWidth / slidesPerView;
    const offset = currentSlide * slideWidth;
    track.style.transform = `translateX(-${offset}px)`;

    // Actualizar dots
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
    });
  }

  function goToSlide(index) {
    const maxIndex = totalSlides - getSlidesPerView();
    currentSlide = Math.max(0, Math.min(index, maxIndex));
    updateCarousel();
    resetAutoplay();
  }

  function nextSlide() {
    const maxIndex = totalSlides - getSlidesPerView();
    currentSlide = currentSlide >= maxIndex ? 0 : currentSlide + 1;
    updateCarousel();
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    autoplayInterval = setInterval(nextSlide, 4000);
  }

  // Touch events para arrastre
  track.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      clearInterval(autoplayInterval);
    },
    { passive: true },
  );

  track.addEventListener("touchend", (e) => {
    endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToSlide(currentSlide + 1);
      } else {
        goToSlide(currentSlide - 1);
      }
    }
    resetAutoplay();
  });

  // Pausar autoplay al hover
  track.addEventListener("mouseenter", () => clearInterval(autoplayInterval));
  track.addEventListener("mouseleave", resetAutoplay);

  // Iniciar
  updateCarousel();
  resetAutoplay();

  // Recalcular al redimensionar
  window.addEventListener("resize", updateCarousel);
}

/* --- Filtros de propiedades --- */
function initPropertyFilters() {
  const tabs = document.querySelectorAll(".filter-tab");
  const cards = document.querySelectorAll(".properties-grid .property-card");
  if (!tabs.length || !cards.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      // Actualizar tab activo
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const filter = tab.getAttribute("data-filter");

      cards.forEach((card) => {
        const category = card.getAttribute("data-category");
        if (filter === "todos" || category === filter) {
          card.style.opacity = "1";
          card.style.transform = "scale(1)";
          card.style.display = "";
          // Pequeño retraso para permitir la transición
          setTimeout(() => {
            card.style.position = "";
          }, 400);
        } else {
          card.style.opacity = "0";
          card.style.transform = "scale(0.95)";
          card.style.transition = "opacity 0.4s ease, transform 0.4s ease";
          setTimeout(() => {
            card.style.display = "none";
          }, 400);
        }
      });
    });
  });
}

/* --- Galería de propiedad en detalle --- */
function initGallery() {
  const mainImg = document.querySelector(".gallery-main img");
  const thumbs = document.querySelectorAll(".gallery-thumb");
  if (!mainImg || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const newSrc = thumb.querySelector("img").getAttribute("src");
      const newAlt = thumb.querySelector("img").getAttribute("alt");
      mainImg.setAttribute("src", newSrc);
      mainImg.setAttribute("alt", newAlt);

      thumbs.forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
    });
  });
}

/* --- Búsqueda avanzada (expandir/colapsar) --- */
function initAdvancedSearch() {
  const toggle = document.querySelector(".advanced-search-toggle");
  const panel = document.querySelector(".advanced-search");
  if (!toggle || !panel) return;

  toggle.addEventListener("click", () => {
    const isExpanded = panel.classList.contains("expanded");
    panel.classList.toggle("expanded");
    toggle.textContent = isExpanded
      ? "+ Búsqueda avanzada"
      : "- Ocultar búsqueda avanzada";
    toggle.setAttribute("aria-expanded", !isExpanded);
  });
}

/* --- Smooth scroll para enlaces internos --- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

/* --- Validación de formulario de contacto --- */
function initFormValidation() {
  const form = document.querySelector(".contact-form form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Validación básica HTML5 ya aplicada con required
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Simular envío
    const submitBtn = form.querySelector(".btn-submit");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Enviando...";
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.textContent = "✓ Mensaje enviado";
      submitBtn.style.background = "#1f4d38";
      form.reset();

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.background = "";
      }, 3000);
    }, 1500);
  });

  // Float labels: marcar campos con placeholder=" " para que funcione :not(:placeholder-shown)
  const inputs = form.querySelectorAll(
    'input[type="text"], input[type="email"], input[type="tel"], textarea',
  );
  inputs.forEach((input) => {
    if (!input.getAttribute("placeholder")) {
      input.setAttribute("placeholder", " ");
    }
    input.addEventListener("input", () => {
      // Forzar re-evaluación de estilos para float label
    });
  });
}

/* --- Detectar página actual para funcionalidades específicas --- */
function detectCurrentPage() {
  const path = window.location.pathname;
  const body = document.body;

  if (path.includes("propiedades")) {
    body.classList.add("page-propiedades");
  } else if (path.includes("propiedad-detalle")) {
    body.classList.add("page-propiedad-detalle");
  } else if (path.includes("sobre-nosotros")) {
    body.classList.add("page-sobre-nosotros");
  } else if (path.includes("contacto")) {
    body.classList.add("page-contacto");
  } else {
    body.classList.add("page-inicio");
  }
}
