/* =========================================================
   Навигация по слайдам + анимации появления
   ========================================================= */
(function () {
  "use strict";

  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;

  const progressBar = document.getElementById("progressBar");
  const counterCur = document.getElementById("counterCur");
  const counterTotal = document.getElementById("counterTotal");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");

  let current = 0;
  let ticking = false;

  counterTotal.textContent = String(total).padStart(2, "0");

  /* ---------- Утилиты ---------- */
  const pad = (n) => String(n).padStart(2, "0");

  function setActive(index) {
    const i = Math.max(0, Math.min(total - 1, index));
    if (i === current && slides[i].classList.contains("active")) {
      updateHud(i);
      return;
    }
    slides.forEach((s, idx) => s.classList.toggle("active", idx === i));
    current = i;
    updateHud(i);
  }

  function updateHud(index) {
    counterCur.textContent = pad(index + 1);
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === total - 1;
  }

  function goTo(index) {
    const i = Math.max(0, Math.min(total - 1, index));
    slides[i].scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(i);
  }

  /* ---------- Прогресс-бар + активный слайд ---------- */
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";

      // Активный слайд = тот, что ближе к центру экрана
      const mid = window.scrollY + window.innerHeight * 0.5;
      let idx = 0;
      for (let i = 0; i < total; i++) {
        if (slides[i].offsetTop <= mid) idx = i;
      }
      setActive(idx);
      ticking = false;
    });
  }

  /* ---------- Клавиатура ---------- */
  function onKey(e) {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        goTo(current + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        goTo(current - 1);
        break;
      case " ":
        e.preventDefault();
        goTo(e.shiftKey ? current - 1 : current + 1);
        break;
      case "Home":
        e.preventDefault();
        goTo(0);
        break;
      case "End":
        e.preventDefault();
        goTo(total - 1);
        break;
    }
  }

  /* ---------- События ---------- */
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  document.addEventListener("keydown", onKey);

  btnPrev.addEventListener("click", () => goTo(current - 1));
  btnNext.addEventListener("click", () => goTo(current + 1));

  /* ---------- Свайпы (мобильные) ---------- */
  let touchY = null;
  document.addEventListener("touchstart", (e) => {
    touchY = e.changedTouches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    if (touchY === null) return;
    const dy = e.changedTouches[0].clientY - touchY;
    touchY = null;
    if (Math.abs(dy) > 70) {
      // нативный скролл и так работает — не мешаем
    }
  }, { passive: true });

  /* ---------- Инициализация ---------- */
  slides[0].classList.add("active");
  updateHud(0);

  // Переход по ссылке вида #slide-5 (мгновенный, без smooth-анимации)
  const hashMatch = /^#slide-(\d+)$/.exec(window.location.hash || "");
  if (hashMatch) {
    const i = Math.max(0, Math.min(total - 1, parseInt(hashMatch[1], 10) - 1));
    window.scrollTo({ top: slides[i].offsetTop, behavior: "instant" });
    setActive(i);
  }

  onScroll();
})();
