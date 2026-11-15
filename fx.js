// Kartu muncul pelan saat di-scroll
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".kelas-card, .section-title, .hall-link").forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--rd", (i % 3) * 90 + "ms");
    io.observe(el);
  });
})();