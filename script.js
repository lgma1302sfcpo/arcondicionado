document.documentElement.classList.add("js");

const navShell = document.querySelector("[data-nav]");
const revealItems = document.querySelectorAll("[data-reveal]");
const counters = document.querySelectorAll("[data-counter]");
const quoteForm = document.querySelector("#quoteForm");
const footerYear = document.querySelector("#footerYear");
const carousels = document.querySelectorAll("[data-carousel]");

const setNavState = () => {
  if (!navShell) {
    return;
  }

  navShell.classList.toggle("is-scrolled", window.scrollY > 20);
};

setNavState();
window.addEventListener("scroll", setNavState, { passive: true });

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      return;
    }

    entry.target.classList.add("is-visible");

    if (entry.target.hasAttribute("data-counter")) {
      animateCounter(entry.target);
    }

    revealObserver.unobserve(entry.target);
  });
}, {
  threshold: 0.18
});

revealItems.forEach((item) => revealObserver.observe(item));
counters.forEach((counter) => revealObserver.observe(counter));

counters.forEach((counter) => {
  counter.textContent = counter.dataset.counter === "5" ? "0,0" : "0";
});

function animateCounter(element) {
  if (element.dataset.animated === "true") {
    return;
  }

  element.dataset.animated = "true";
  const target = Number(element.dataset.counter);
  const duration = 1100;
  const startTime = performance.now();

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target === 5
      ? (eased * target).toFixed(1)
      : Math.round(eased * target);

    element.textContent = value.toString().replace(".", ",");

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
}

carousels.forEach((carousel) => {
  const track = carousel.querySelector(".banner-track");
  const slides = Array.from(carousel.querySelectorAll(".banner-slide"));
  const prevButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const dotsContainer = carousel.querySelector("[data-carousel-dots]");
  const thumbs = Array.from(carousel.querySelectorAll(".banner-thumb"));
  let currentIndex = 0;
  let autoPlayId;

  if (!track || slides.length === 0) {
    return;
  }

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "banner-dot";
    dot.setAttribute("aria-label", `Ir para banner ${index + 1}`);
    dot.addEventListener("click", () => goToSlide(index));
    dotsContainer?.appendChild(dot);
  });

  const dots = Array.from(carousel.querySelectorAll(".banner-dot"));

  function render() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    slides.forEach((slide, index) => {
      slide.setAttribute("aria-hidden", String(index !== currentIndex));
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === currentIndex);
    });

    thumbs.forEach((thumb, index) => {
      thumb.classList.toggle("is-active", index === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    render();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayId = window.setInterval(nextSlide, 5000);
  }

  function stopAutoPlay() {
    if (autoPlayId) {
      window.clearInterval(autoPlayId);
    }
  }

  prevButton?.addEventListener("click", () => goToSlide(currentIndex - 1));
  nextButton?.addEventListener("click", nextSlide);

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", () => goToSlide(index));
  });

  carousel.addEventListener("mouseenter", stopAutoPlay);
  carousel.addEventListener("mouseleave", startAutoPlay);
  carousel.addEventListener("focusin", stopAutoPlay);
  carousel.addEventListener("focusout", startAutoPlay);

  render();
  startAutoPlay();
});

if (quoteForm) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nome = document.querySelector("#nome").value.trim();
    const bairro = document.querySelector("#bairro").value.trim();
    const servico = document.querySelector("#servico").value;
    const mensagem = document.querySelector("#mensagem").value.trim();

    const linhas = [
      "Olá, RefriAr. Vim pelo site e quero pedir um orçamento.",
      nome ? `Nome: ${nome}` : "",
      bairro ? `Local: ${bairro}` : "",
      `Serviço: ${servico}`,
      mensagem ? `Detalhes: ${mensagem}` : ""
    ].filter(Boolean);

    const texto = encodeURIComponent(linhas.join("\n"));
    window.open(`https://wa.me/5513982113649?text=${texto}`, "_blank", "noopener");
  });
}

if (footerYear) {
  footerYear.textContent = String(new Date().getFullYear());
}
