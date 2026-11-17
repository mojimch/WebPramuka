// ===== HELPER =====
const nf = new Intl.NumberFormat("id-ID");

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}
function genderLabel(g) { return g === "putra" ? "Regu Putra" : "Regu Putri"; }
function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("id-ID",
    { day: "numeric", month: "long", year: "numeric" });
}
function monthLabel() {
  return new Date(ACTIVE_MONTH.year, ACTIVE_MONTH.month - 1, 1)
    .toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}
function signed(n) { return n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "0"; }

function monthRange() {
  const y = ACTIVE_MONTH.year, m = ACTIVE_MONTH.month;
  const pad = n => String(n).padStart(2, "0");
  const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
  return { from: `${y}-${pad(m)}-01`, to: `${ny}-${pad(nm)}-01` };
}

// Angka naik pelan dari 0 (langsung final kalau pengguna minta animasi dikurangi)
function countUp(el, to, ms, delayMs) {
  if (!el) return;
  if (to === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = nf.format(to);
    return;
  }
  el.textContent = "0";
  setTimeout(() => {
    const t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / ms, 1);
      el.textContent = nf.format(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, delayMs);
}

// Foto header detail regu: sesuai jenis regu. Angka = urutan di FOTO (0 = 1.jpg, 5 = 6.jpg)
const FOTO_PUTRA = [5, 2, 0];
const FOTO_PUTRI = [4, 3, 1];
function teamPhoto(team) {
  if (typeof FOTO === "undefined" || !FOTO.length) return null;
  const same = TEAMS.filter(t => t.gender === team.gender);
  const pool = team.gender === "putra" ? FOTO_PUTRA : FOTO_PUTRI;
  return FOTO[pool[same.findIndex(t => t.id === team.id) % pool.length] % FOTO.length];
}

// ===== DATA DARI DATABASE =====
// Ranking & total dihitung oleh view di database, bukan disimpan manual.
async function loadMonthly(kelas) {
  const { data, error } = await sb.from("leaderboard_monthly")
    .select("team_id,meetings,total_pts")
    .eq("year", ACTIVE_MONTH.year).eq("month", ACTIVE_MONTH.month).eq("class_id", kelas);
  if (error) throw error;
  return data;
}

// Gabungkan master regu + skor bulanan. Regu tanpa skor = 0 poin.
function rankTeams(kelas, rows) {
  const by = {};
  (rows || []).forEach(r => { by[r.team_id] = r; });
  const list = TEAMS.filter(t => t.kelas === kelas)
    .map(t => ({ ...t, total: by[t.id]?.total_pts ?? 0, meetings: by[t.id]?.meetings ?? 0 }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  list.forEach((t, i) => { t.rank = (i > 0 && t.total === list[i - 1].total) ? list[i - 1].rank : i + 1; });
  return list;
}

// ===== HOME =====
function renderHome() {
  document.getElementById("kelas-grid").innerHTML = KELAS_LIST.map(k => {
    const names = TEAMS.filter(t => t.kelas === k).map(t => esc(t.name)).join(" · ");
    return `
      <a class="kelas-card" href="kelas.html?k=${k}">
        <span class="kelas-num">${k}</span>
        <span class="kelas-body"><strong>Kelas ${k}</strong><small>${names}</small></span>
        <span class="arrow" aria-hidden="true">→</span>
      </a>`;
  }).join("");
}

// ===== LEADERBOARD KELAS =====
async function renderKelas() {
  const k = Number(new URLSearchParams(location.search).get("k"));
  if (!KELAS_LIST.includes(k)) { location.replace("index.html"); return; }

  document.title = `Kelas ${k} · Pramuka MI Attaqwa 11`;
  document.getElementById("kelas-title").textContent = `Kelas ${k}`;

  // header berfoto
  if (typeof FOTO !== "undefined" && FOTO.length) {
    const f = FOTO[[2, 5, 0][k - 4] % FOTO.length];
    const head = document.querySelector(".page-head");
    head.classList.add("photo");
    head.style.setProperty("--ph", `url("${f.src}")`);
    head.style.setProperty("--pos", f.pos || "50% 50%");
  }

  const monthEl = document.getElementById("kelas-month");
  const box = document.getElementById("leaderboard");
  monthEl.textContent = "Memuat…";

  let rows;
  try { rows = await loadMonthly(k); }
  catch (e) {
    console.error(e);
    monthEl.textContent = "";
    box.innerHTML = `<p class="muted">Gagal memuat data. Coba refresh halaman.</p>`;
    return;
  }

  monthEl.textContent = rows.length
    ? `Akumulasi ${monthLabel()}`
    : `Belum ada pertemuan di ${monthLabel()}`;

  const list = rankTeams(k, rows);
  const n = list.length;
  const max = Math.max(1, ...list.map(t => t.total));

  // HTML urut 1 → n, animasi muncul n → 1 lewat --delay
  box.innerHTML = list.map(t => {
    const top = t.rank === 1 && t.total > 0;
    let delay = 0.2 + (n - t.rank) * 0.4;
    if (top) delay += 0.6;
    const tier = t.total === 0 ? 4 : Math.min(t.rank, 4);
    const pct = Math.round((t.total / max) * 100);
    return `
      <a class="team-card ${top ? "is-first" : ""}" data-rank="${tier}" href="detail.html?team=${t.id}" style="--delay:${delay}s">
        ${top ? `<span class="crown-tag">Juara 1</span>` : ""}
        <span class="team-rank">${t.total === 0 ? "–" : t.rank}</span>
        ${identityMark(t.id)}
        <span class="team-info"><strong>${esc(t.name)}</strong><small>${genderLabel(t.gender)}</small><span class="bar"><i style="--w:${pct}%"></i></span></span>
        <span class="team-score"><span class="num" data-to="${t.total}">${nf.format(t.total)}</span><small>poin</small></span>
      </a>`;
  }).join("");

  // poin naik dari 0 tepat saat kartunya muncul
  box.querySelectorAll(".team-card").forEach(card => {
    const num = card.querySelector(".num");
    const d = parseFloat(card.style.getPropertyValue("--delay")) || 0;
    countUp(num, Number(num.dataset.to), card.classList.contains("is-first") ? 1500 : 900, (d + 0.25) * 1000);
  });

  renderWeekly(k).catch(console.error);
}

// Top 3 mingguan + Most Improved dari pertemuan terakhir
async function renderWeekly(k) {
  const el = document.getElementById("weekly");
  if (!el) return;
  const last = await sb.from("leaderboard_weekly").select("meeting_id,meeting_date")
    .eq("class_id", k).order("meeting_date", { ascending: false }).limit(1);
  if (!last.data || !last.data.length) return;
  const { meeting_id, meeting_date } = last.data[0];

  const [w, imp] = await Promise.all([
    sb.from("leaderboard_weekly").select("team_id,total_pts,rank")
      .eq("meeting_id", meeting_id).eq("class_id", k).order("rank").limit(3),
    sb.from("most_improved").select("team_id,improvement")
      .eq("meeting_id", meeting_id).eq("class_id", k)
      .order("improvement", { ascending: false }).limit(1)
  ]);

  const name = id => TEAMS.find(t => t.id === id)?.name ?? id;
  const top = (w.data || []).map(r =>
    `<li><span>#${r.rank}</span><strong>${esc(name(r.team_id))}</strong><em>${nf.format(r.total_pts)}</em></li>`).join("");
  const best = imp.data && imp.data[0] && imp.data[0].improvement > 0
    ? `<div class="improved"><div><small>Most Improved</small><strong>${esc(name(imp.data[0].team_id))}</strong></div><em>+${imp.data[0].improvement} poin</em></div>`
    : "";

  el.innerHTML = `<h2>Top 3 · ${formatDate(meeting_date)}</h2><ol class="top3">${top}</ol>${best}`;
}

// ===== DETAIL REGU =====
async function renderDetail() {
  const root = document.getElementById("detail");
  const id = new URLSearchParams(location.search).get("team");
  const team = TEAMS.find(t => t.id === id);

  if (!team) {
    root.innerHTML = `<div class="empty"><p>Regu tidak ditemukan.</p><a class="btn" href="index.html">Kembali ke Home</a></div>`;
    return;
  }
  document.title = `${team.name} · Pramuka MI Attaqwa 11`;
  root.innerHTML = `<p class="muted">Memuat…</p>`;

  let monthly, hist;
  try {
    const { from, to } = monthRange();
    const [m, h] = await Promise.all([
      loadMonthly(team.kelas),
      sb.from("team_meeting_totals")
        .select("meeting_date,attendance_pts,attribute_pts,task_pts,speed_pts,yel_pts,coupon_pts,total_pts")
        .eq("team_id", team.id).gte("meeting_date", from).lt("meeting_date", to)
        .order("meeting_date", { ascending: false })
    ]);
    if (h.error) throw h.error;
    monthly = m; hist = h.data;
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="empty"><p>Gagal memuat data. Coba refresh halaman.</p><a class="btn" href="kelas.html?k=${team.kelas}">Kembali</a></div>`;
    return;
  }

  const me = rankTeams(team.kelas, monthly).find(t => t.id === team.id);
  const photo = teamPhoto(team);
  const heroAttrs = photo
    ? `class="detail-hero photo" style="--ph:url('${photo.src}');--pos:${photo.pos || "50% 50%"}"`
    : `class="detail-hero"`;

  const historyHtml = hist.length
    ? hist.map(h => `
        <article class="meeting">
          <header>
            <strong>${formatDate(h.meeting_date)}</strong>
            <span class="meeting-total">${nf.format(h.total_pts)} poin</span>
          </header>
          <dl>
            <div><dt>Kehadiran</dt><dd>${signed(h.attendance_pts)}</dd></div>
            <div><dt>Atribut</dt><dd>${signed(h.attribute_pts)}</dd></div>
            <div><dt>Tugas</dt><dd>${signed(h.task_pts)}</dd></div>
            <div><dt>Speed bonus</dt><dd>${signed(h.speed_pts)}</dd></div>
            <div><dt>Yel-yel</dt><dd>${signed(h.yel_pts)}</dd></div>
            <div><dt>Kupon (${h.coupon_pts / 5})</dt><dd>${signed(h.coupon_pts)}</dd></div>
          </dl>
        </article>`).join("")
    : `<p class="muted">Belum ada pertemuan bulan ini.</p>`;

  root.innerHTML = `
    <a class="back" href="kelas.html?k=${team.kelas}">← Kelas ${team.kelas}</a>

    <section ${heroAttrs} data-rank="${me.total === 0 ? 4 : Math.min(me.rank, 4)}">
      <div class="hero-mark" style="--delay:.3s">${identityMark(team.id)}</div>
      <div class="chips">
        <span class="chip">Kelas ${team.kelas}</span>
        <span class="chip">${genderLabel(team.gender)}</span>
      </div>
      <h1>${esc(team.name)}</h1>
    </section>

    <section class="stats">
      <div class="stat"><small>Peringkat</small><strong>${me.total === 0 ? "–" : "#" + me.rank}</strong></div>
      <div class="stat"><small>Total poin</small><strong class="num" data-to="${me.total}">${nf.format(me.total)}</strong></div>
      <div class="stat"><small>Pertemuan</small><strong class="num" data-to="${me.meetings}">${me.meetings}</strong></div>
    </section>

    <section class="block">
      <h2>Pengurus</h2>
      <div class="pengurus">
        <div><span class="avatar">${esc(team.pinru[0])}</span><small>Pinru</small><strong>${esc(team.pinru)}</strong></div>
        <div><span class="avatar">${esc(team.wapinru[0])}</span><small>Wapinru</small><strong>${esc(team.wapinru)}</strong></div>
      </div>
    </section>

    <section class="block">
      <h2>Anggota <span class="count">${team.members.length}</span></h2>
      <ul class="members">${team.members.map((m, i) => `<li style="--i:${i}">${esc(m)}</li>`).join("")}</ul>
    </section>

    <section class="block">
      <h2>Riwayat pertemuan · ${monthLabel()}</h2>
      ${historyHtml}
    </section>`;

  root.querySelectorAll(".num").forEach(el => countUp(el, Number(el.dataset.to), 1100, 350));
}

// ===== JALANKAN HALAMAN YANG SESUAI =====
const page = document.body.dataset.page;
if (page === "home") renderHome();
if (page === "kelas") renderKelas();
if (page === "detail") renderDetail();