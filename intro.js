// Opening: lengkap di kunjungan pertama, singkat setelahnya, dilewati kalau sudah tampil di sesi ini
(function () {
  let first = true;
  try {
    if (sessionStorage.getItem("a11_intro")) return;
    sessionStorage.setItem("a11_intro", "1");
    first = !localStorage.getItem("a11_seen");
    localStorage.setItem("a11_seen", "1");
  } catch (e) { first = false; } // storage diblokir: tampilkan versi singkat

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const full = first && !reduce;

  const el = document.createElement("div");
  el.id = "intro";
  el.className = "intro " + (full ? "intro-full" : "intro-short");
  el.innerHTML = `
    <canvas></canvas>
    <div class="intro-light"></div>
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

  // Partikel halus (dimatikan kalau pengguna minta animasi dikurangi)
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
      gold: Math.random() < 0.25
    }));
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
        ctx.beginPath();
        ctx.fillStyle = d.gold ? `rgba(242,182,50,${d.a})` : `rgba(234,223,200,${d.a})`;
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
    document.documentElement.classList.remove("intro-lock");
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, 800);
  }
  el.querySelector(".intro-skip").addEventListener("click", close);
  setTimeout(close, full ? 4800 : 1400);
})();