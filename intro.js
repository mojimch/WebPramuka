// Opening: kunjungan pertama = kredit pembuat lalu opening Pramuka. Berikutnya = singkat.
(function () {
  // ===== PENGATURAN (ubah di sini) =====
  const MAKER_LABEL = "Dibuat oleh";
  const MAKER_NAME = "mojimch";
  const MAKER_LOGO = "assets/logo-maker.png";
  const CLAUDE_LOGO = "assets/logo-claude.png";
  const BACKDROP = "assets/1.jpg"; // foto latar opening
  // =====================================

    const force = new URLSearchParams(location.search).has("intro"); // index.html?intro = selalu tampil lengkap
  let first = true;
  try {
    if (!force && sessionStorage.getItem("a11_intro")) return;
    sessionStorage.setItem("a11_intro", "1");
    first = force || !localStorage.getItem("a11_seen");
    localStorage.setItem("a11_seen", "1");
  } catch (e) { first = force; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const full = first && !reduce;

  const maker = full ? `
    <div class="intro-maker" aria-hidden="true">
      <p class="mk-label">${MAKER_LABEL}</p>
      <div class="mk-row">
        <img class="mk-logo" src="${MAKER_LOGO}" alt="" data-name="${MAKER_NAME}">
        <span class="mk-x">×</span>
        <img class="mk-logo" src="${CLAUDE_LOGO}" alt="" data-name="Claude">
      </div>
      <p class="mk-name">${MAKER_NAME} &amp; Claude</p>
    </div>` : "";

  const el = document.createElement("div");
  el.id = "intro";
  el.className = "intro " + (full ? "intro-full" : "intro-short");
  el.innerHTML = `
    <div class="intro-photo"></div>
    <canvas></canvas>
    <div class="intro-light"></div>
    ${maker}
    <div class="intro-center">
      <img class="intro-logo" src="assets/logo-attaqwa.png" alt="">
      <div class="intro-title" aria-hidden="true"><span>PRAMUKA</span><span>MI ATTAQWA 11</span></div>
      <svg class="intro-emblem" viewBox="0 0 64 64" aria-hidden="true">
        <path pathLength="1" d="M32 54 C29 40 29 26 32 8 C35 26 35 40 32 54Z"/>
        <path pathLength="1" d="M32 40 C22 38 14 30 12 20 C22 22 30 30 32 40"/>
        <path pathLength="1" d="M32 40 C42 38 50 30 52 20 C42 22 34 30 32 40"/>
        <path pathLength="1" d="M22 57 C24 51 40 51 42 57 C40 62 24 62 22 57Z"/>
      </svg>
    </div>
    <button class="intro-skip" type="button">Lewati</button>`;
  document.body.appendChild(el);
  document.documentElement.classList.add("intro-lock");

  if (full) {
    el.querySelector(".intro-photo").style.backgroundImage = `url("${BACKDROP}")`;
    // kalau file logo belum ada, ganti dengan tulisan nama
    el.querySelectorAll(".mk-logo").forEach(img => img.addEventListener("error", () => {
      const s = document.createElement("span");
      s.className = "mk-fallback";
      s.textContent = img.dataset.name;
      img.replaceWith(s);
    }));
  }

  // Partikel halus
  let raf = 0;
  if (!reduce) {
    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    let W = 0, H = 0;
    const size = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    size(); addEventListener("resize", size);
    const dots = Array.from({ length: full ? 45 : 20 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.5 + 0.4) * dpr,
      vx: (Math.random() - 0.5) * 0.12 * dpr,
      vy: -(Math.random() * 0.25 + 0.05) * dpr,
      a: Math.random() * 0.45 + 0.15,
      warm: Math.random() < 0.25
    }));
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
        ctx.beginPath();
        ctx.fillStyle = d.warm ? `rgba(176,132,84,${d.a})` : `rgba(224,218,200,${d.a})`;
        ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
  }

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    el.classList.add("out");
    document.documentElement.classList.remove("intro-lock"); // animasi Home mulai jalan
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, 800);
  }
  el.querySelector(".intro-skip").addEventListener("click", close);
  setTimeout(close, full ? 7200 : 1400);
})();